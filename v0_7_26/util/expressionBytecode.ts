/**
 * Combat expressions lowered to a flat stack-machine program.
 *
 * `evalExpNoFloor` already compiles an expression to a tree of JS closures, which
 * is fast in V8 but cannot cross into another language: the tree IS JS functions.
 * This module lowers the same mathjs AST to a flat integer program plus a constant
 * pool, which is a form the Rust combat sim can execute directly out of its own
 * linear memory with no callbacks into JS.
 *
 * The semantics are deliberately NOT re-derived here. Every opcode is defined to
 * match the corresponding branch of `buildFast`, and the two shared primitives
 * (`safeNum` on arithmetic, `nearlyEqual` on comparisons) are imported rather than
 * reimplemented, so a change to either cannot silently desynchronise the two
 * evaluators. `parseExpression` is likewise shared, so both see the same tokens.
 *
 * A program is two arrays:
 *   code   Int32Array   opcodes and their inline operands
 *   consts Float64Array numeric literals, referenced by index
 *
 * Both are trivially copyable into WASM memory. Symbols are interned ids
 * (see symbolTable), so a variable read is an integer, never a string hash.
 *
 * `compileToBytecode` returns undefined for anything it cannot represent exactly,
 * mirroring `buildFast` returning null. Those expressions keep using mathjs today;
 * for the Rust port they are the set that would need handling before the sim can
 * own resolution, which is why {@link bytecodeCoverage} exists to count them.
 */
import type { MathNode, ConstantNode, SymbolNode, OperatorNode, FunctionNode } from 'mathjs';
import type { ConditionalNode, ParenthesisNode } from 'mathjs';
import {
  DOT_SEP,
  RNG_SYMBOL,
  nearlyEqual,
  parseExpression,
  safeNum,
} from './evalExpNoFloor';
import { internSymbol, symbolName } from './symbolTable';
import { isLazyScope, readVar, type LazyScope, type VariableScope } from './variableScope';

/**
 * Stack-machine opcodes. Values are frozen: the Rust interpreter will match on
 * these integers, so reordering them is a breaking change to the ABI.
 */
export const enum Op {
  /** operand: index into `consts`. Pushes that literal. */
  Const = 1,
  /** operand: interned symbol id. Pushes the scope's value, or 0 when absent. */
  Var = 2,
  /** operands: object symbol id, property symbol id. Pushes `obj.prop`, or 0. */
  Dot = 3,

  Add = 10,
  Sub = 11,
  Mul = 12,
  Div = 13,
  Neg = 14,
  Pos = 15,

  Gt = 20,
  Gte = 21,
  Lt = 22,
  Lte = 23,
  Eq = 24,
  Neq = 25,
  And = 26,
  Or = 27,
  Not = 28,

  Min2 = 30,
  Max2 = 31,
  /** operand: argument count. Folds that many stack values. */
  MinN = 32,
  MaxN = 33,
  Floor = 34,
  Ceil = 35,
  Abs = 36,
  Sqrt = 37,
  Sign = 38,

  /** operand: absolute target index in `code`. */
  Jump = 40,
  /** operand: absolute target index. Pops; jumps when the value is 0. */
  JumpIfFalse = 41,
}

export interface ExpressionProgram {
  code: Int32Array;
  consts: Float64Array;
  /** Interned ids this program reads, for dependency analysis and bake closure. */
  symbols: number[];
  /** Max stack depth, so the Rust interpreter can size its stack once. */
  maxStack: number;
}

/** Thrown internally when a node cannot be lowered; caught by compileToBytecode. */
class Unsupported extends Error {}

class Emitter {
  readonly code: number[] = [];
  readonly consts: number[] = [];
  readonly symbols = new Set<number>();
  private depth = 0;
  maxStack = 0;

  /** Records a net stack effect so the interpreter can preallocate. */
  private grow(by: number): void {
    this.depth += by;
    if (this.depth > this.maxStack) this.maxStack = this.depth;
  }

  push(...values: number[]): void {
    for (const v of values) this.code.push(v);
  }

  emitConst(value: number): void {
    let index = this.consts.indexOf(value);
    if (index < 0) {
      index = this.consts.length;
      this.consts.push(value);
    }
    this.push(Op.Const, index);
    this.grow(1);
  }

  emitVar(id: number): void {
    this.symbols.add(id);
    this.push(Op.Var, id);
    this.grow(1);
  }

  emitDot(objId: number, propId: number): void {
    this.symbols.add(objId);
    this.push(Op.Dot, objId, propId);
    this.grow(1);
  }

  /** A pure operator: pops `arity`, pushes one. */
  emitOp(op: Op, arity: number): void {
    this.push(op);
    this.grow(1 - arity);
  }

  emitOpWith(op: Op, operand: number, arity: number): void {
    this.push(op, operand);
    this.grow(1 - arity);
  }

  /** Emits a jump with a placeholder target; returns the operand's index. */
  emitJump(op: Op): number {
    this.push(op, 0);
    if (op === Op.JumpIfFalse) this.grow(-1);
    return this.code.length - 1;
  }

  patch(operandIndex: number): void {
    this.code[operandIndex] = this.code.length;
  }

  /** Both arms of a conditional leave exactly one value; the depth must not
   *  double-count the arm that did not run. */
  restoreDepth(to: number): void {
    this.depth = to;
  }

  get currentDepth(): number {
    return this.depth;
  }
}

const BINARY_OPS: Record<string, Op> = {
  add: Op.Add,
  subtract: Op.Sub,
  multiply: Op.Mul,
  divide: Op.Div,
  larger: Op.Gt,
  largerEq: Op.Gte,
  smaller: Op.Lt,
  smallerEq: Op.Lte,
  equal: Op.Eq,
  unequal: Op.Neq,
  and: Op.And,
  or: Op.Or,
};

const UNARY_OPS: Record<string, Op> = {
  unaryMinus: Op.Neg,
  unaryPlus: Op.Pos,
  not: Op.Not,
};

const UNARY_FNS: Record<string, Op> = {
  floor: Op.Floor,
  ceil: Op.Ceil,
  abs: Op.Abs,
  sqrt: Op.Sqrt,
  sign: Op.Sign,
};

const emit = (node: MathNode, e: Emitter): void => {
  switch (node.type) {
    case 'ConstantNode': {
      const raw = (node as ConstantNode).value;
      const v = typeof raw === 'boolean' ? (raw ? 1 : 0) : Number(raw);
      if (Number.isNaN(v)) throw new Unsupported('non-numeric constant');
      e.emitConst(v);
      return;
    }
    case 'SymbolNode': {
      const name = (node as SymbolNode).name;
      // {rng} draws a fresh random number per evaluation, so it is not a pure
      // function of the scope and cannot be part of a portable program. buildFast
      // refuses these too.
      if (name === RNG_SYMBOL) throw new Unsupported('{rng}');
      const dot = name.indexOf(DOT_SEP);
      if (dot >= 0) {
        e.emitDot(internSymbol(name.slice(0, dot)), internSymbol(name.slice(dot + DOT_SEP.length)));
        return;
      }
      e.emitVar(internSymbol(name));
      return;
    }
    case 'ParenthesisNode':
      emit((node as ParenthesisNode).content, e);
      return;
    case 'ConditionalNode': {
      // Only the taken arm runs, matching buildFast's `cond ? t : f`.
      const c = node as ConditionalNode;
      emit(c.condition, e);
      const toFalse = e.emitJump(Op.JumpIfFalse);
      const afterCond = e.currentDepth;
      emit(c.trueExpr, e);
      const toEnd = e.emitJump(Op.Jump);
      e.patch(toFalse);
      e.restoreDepth(afterCond);
      emit(c.falseExpr, e);
      e.patch(toEnd);
      return;
    }
    case 'OperatorNode': {
      const o = node as OperatorNode;
      const binary = BINARY_OPS[o.fn];
      if (binary !== undefined && o.args.length === 2) {
        emit(o.args[0], e);
        emit(o.args[1], e);
        e.emitOp(binary, 2);
        return;
      }
      const unary = UNARY_OPS[o.fn];
      if (unary !== undefined && o.args.length === 1) {
        emit(o.args[0], e);
        e.emitOp(unary, 1);
        return;
      }
      throw new Unsupported(`operator ${o.fn}/${o.args.length}`);
    }
    case 'FunctionNode': {
      const fnNode = node as FunctionNode;
      const fnRef = fnNode.fn;
      const name = fnRef && fnRef.type === 'SymbolNode' ? (fnRef as SymbolNode).name : undefined;
      if (name === undefined) throw new Unsupported('computed function');
      const args = fnNode.args;
      const unaryFn = UNARY_FNS[name];
      if (unaryFn !== undefined) {
        if (args.length !== 1) throw new Unsupported(`${name}/${args.length}`);
        emit(args[0], e);
        e.emitOp(unaryFn, 1);
        return;
      }
      if (name === 'min' || name === 'max') {
        if (args.length === 0) throw new Unsupported(`${name}/0`);
        for (const arg of args) emit(arg, e);
        if (args.length === 2) {
          e.emitOp(name === 'min' ? Op.Min2 : Op.Max2, 2);
        } else if (args.length === 1) {
          // A single argument folds to itself; nothing to emit.
        } else {
          e.emitOpWith(name === 'min' ? Op.MinN : Op.MaxN, args.length, args.length);
        }
        return;
      }
      throw new Unsupported(`function ${name}`);
    }
    default:
      throw new Unsupported(node.type);
  }
};

/**
 * Lowers an expression to a portable program, or returns undefined when it uses a
 * construct the machine does not represent exactly.
 */
export const compileToBytecode = (exp: string): ExpressionProgram | undefined => {
  let parsed: MathNode;
  try {
    parsed = parseExpression(exp);
  } catch {
    return undefined;
  }
  const e = new Emitter();
  try {
    emit(parsed, e);
  } catch (err) {
    if (err instanceof Unsupported) return undefined;
    throw err;
  }
  return {
    code: Int32Array.from(e.code),
    consts: Float64Array.from(e.consts),
    symbols: [...e.symbols],
    maxStack: Math.max(1, e.maxStack),
  };
};

/** Reads one variable exactly as the compiled closures' lazy reader does. */
const readSymbol = (scope: VariableScope, id: number): number => {
  if (isLazyScope(scope)) {
    const lazy = scope as LazyScope;
    const v = lazy.getById !== undefined ? lazy.getById(id) : lazy.get(symbolName(id));
    return v === undefined ? 0 : v;
  }
  const v = (scope as Record<string, number>)[symbolName(id)];
  return typeof v === 'number' ? v : 0;
};

/**
 * Reference interpreter for a program.
 *
 * Its job is to prove the lowering is correct against the existing evaluator
 * before any Rust exists, and to serve as the line-by-line model the Rust
 * interpreter is written from. It is not intended to beat the closure tree in V8.
 */
export const runBytecode = (program: ExpressionProgram, scope: VariableScope): number => {
  const { code, consts } = program;
  const stack = new Float64Array(program.maxStack + 1);
  let sp = 0;
  let pc = 0;

  while (pc < code.length) {
    const op = code[pc++];
    switch (op) {
      case Op.Const:
        stack[sp++] = consts[code[pc++]];
        break;
      case Op.Var:
        stack[sp++] = readSymbol(scope, code[pc++]);
        break;
      case Op.Dot: {
        const objId = code[pc++];
        const propId = code[pc++];
        let value = 0;
        if (isLazyScope(scope)) {
          const target = (scope as LazyScope).getObject(symbolName(objId));
          if (target !== undefined) {
            const p = readVar(target, symbolName(propId));
            if (p !== undefined) value = p;
          }
        } else {
          const obj = (scope as Record<string, unknown>)[symbolName(objId)];
          if (obj !== null && typeof obj === 'object') {
            const p = (obj as Record<string, number>)[symbolName(propId)];
            if (typeof p === 'number') value = p;
          }
        }
        stack[sp++] = value;
        break;
      }

      case Op.Add: sp--; stack[sp - 1] = safeNum(stack[sp - 1] + stack[sp]); break;
      case Op.Sub: sp--; stack[sp - 1] = safeNum(stack[sp - 1] - stack[sp]); break;
      case Op.Mul: sp--; stack[sp - 1] = safeNum(stack[sp - 1] * stack[sp]); break;
      case Op.Div: sp--; stack[sp - 1] = safeNum(stack[sp - 1] / stack[sp]); break;
      case Op.Neg: stack[sp - 1] = safeNum(-stack[sp - 1]); break;
      case Op.Pos: stack[sp - 1] = safeNum(+stack[sp - 1]); break;

      case Op.Gt: {
        sp--;
        const x = stack[sp - 1];
        const y = stack[sp];
        stack[sp - 1] = !nearlyEqual(x, y) && x > y ? 1 : 0;
        break;
      }
      case Op.Gte: {
        sp--;
        const x = stack[sp - 1];
        const y = stack[sp];
        stack[sp - 1] = x >= y || nearlyEqual(x, y) ? 1 : 0;
        break;
      }
      case Op.Lt: {
        sp--;
        const x = stack[sp - 1];
        const y = stack[sp];
        stack[sp - 1] = x < y && !nearlyEqual(x, y) ? 1 : 0;
        break;
      }
      case Op.Lte: {
        sp--;
        const x = stack[sp - 1];
        const y = stack[sp];
        stack[sp - 1] = x <= y || nearlyEqual(x, y) ? 1 : 0;
        break;
      }
      case Op.Eq: sp--; stack[sp - 1] = nearlyEqual(stack[sp - 1], stack[sp]) ? 1 : 0; break;
      case Op.Neq: sp--; stack[sp - 1] = nearlyEqual(stack[sp - 1], stack[sp]) ? 0 : 1; break;
      case Op.And: sp--; stack[sp - 1] = stack[sp - 1] !== 0 && stack[sp] !== 0 ? 1 : 0; break;
      case Op.Or: sp--; stack[sp - 1] = stack[sp - 1] !== 0 || stack[sp] !== 0 ? 1 : 0; break;
      case Op.Not: stack[sp - 1] = stack[sp - 1] === 0 ? 1 : 0; break;

      case Op.Min2: sp--; stack[sp - 1] = Math.min(stack[sp - 1], stack[sp]); break;
      case Op.Max2: sp--; stack[sp - 1] = Math.max(stack[sp - 1], stack[sp]); break;
      case Op.MinN: {
        const n = code[pc++];
        let m = Infinity;
        for (let i = 0; i < n; i++) m = Math.min(m, stack[sp - n + i]);
        sp -= n;
        stack[sp++] = m;
        break;
      }
      case Op.MaxN: {
        const n = code[pc++];
        let m = -Infinity;
        for (let i = 0; i < n; i++) m = Math.max(m, stack[sp - n + i]);
        sp -= n;
        stack[sp++] = m;
        break;
      }
      case Op.Floor: stack[sp - 1] = Math.floor(stack[sp - 1]); break;
      case Op.Ceil: stack[sp - 1] = Math.ceil(stack[sp - 1]); break;
      case Op.Abs: stack[sp - 1] = Math.abs(stack[sp - 1]); break;
      case Op.Sqrt: stack[sp - 1] = Math.sqrt(stack[sp - 1]); break;
      case Op.Sign: stack[sp - 1] = Math.sign(stack[sp - 1]); break;

      case Op.Jump:
        pc = code[pc];
        break;
      case Op.JumpIfFalse: {
        const target = code[pc++];
        if (stack[--sp] === 0) pc = target;
        break;
      }
      default:
        throw new Error(`unknown opcode ${op}`);
    }
  }

  const result = stack[sp - 1];
  return Number.isNaN(result) ? 0 : result;
};

/** Compilation outcome over a set of expressions. Used to size the port. */
export interface CoverageReport {
  total: number;
  compiled: number;
  failures: { exp: string; reason: string }[];
}

/**
 * Reports how many of the given expressions lower cleanly. The failures are the
 * set that would still need a JS path (or a new opcode) once the sim moves to
 * Rust, so this number gates the port.
 */
export const bytecodeCoverage = (expressions: Iterable<string>): CoverageReport => {
  const failures: { exp: string; reason: string }[] = [];
  let total = 0;
  let compiled = 0;
  for (const exp of expressions) {
    total++;
    if (compileToBytecode(exp) !== undefined) {
      compiled++;
      continue;
    }
    let reason = 'parse error';
    try {
      const e = new Emitter();
      emit(parseExpression(exp), e);
    } catch (err) {
      reason = err instanceof Unsupported ? err.message : 'parse error';
    }
    failures.push({ exp, reason });
  }
  return { total, compiled, failures };
};
