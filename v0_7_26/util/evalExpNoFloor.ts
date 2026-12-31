import { combatInput } from '../combat/combatReplayInputs';
import {
  parse,
  MathNode,
  ConstantNode,
  SymbolNode,
  OperatorNode,
  FunctionNode,
  ConditionalNode,
  ParenthesisNode,
} from 'mathjs';
import Prando from 'prando';
import { isLazyScope, readVar, type LazyScope, type VariableScope } from './variableScope';
import { internSymbol } from './symbolTable';

export const RNG_SYMBOL = '__rng__';
export const DOT_SEP = '__DOT__';
const DOT_PATTERN = /([a-zA-Z_]\w*)\.([a-zA-Z_]\w*)/g;
const EXPRESSION_SYNTAX_PATTERN = /[-+*/%^()<>=!&|,?:{}]/;

const hasExpressionSyntax = (value: string): boolean => EXPRESSION_SYNTAX_PATTERN.test(value);

/**
 * Preprocesses and parses an expression exactly as the evaluator does.
 *
 * Exported so a second consumer of the same AST (the bytecode compiler, which
 * lowers these expressions to a flat program the Rust sim can run) sees the
 * identical token stream. The preprocessing is load-bearing: `&&`/`||` become
 * mathjs operators, `{rng}` becomes a symbol, and dot accessors are folded to a
 * single symbol name so mathjs does not parse them as property access.
 */
export const parseExpression = (exp: string): MathNode => {
  const preprocessed = exp
    .replaceAll('&&', 'and')
    .replaceAll('||', 'or')
    // Substitute {rng} with a symbol; the actual random value is injected at
    // eval time so each evaluation gets a fresh draw.
    .replaceAll('{rng}', RNG_SYMBOL);
  return parse(preprocessed.replace(DOT_PATTERN, `$1${DOT_SEP}$2`));
};

// One shared Prando for {rng} expressions. Reused across evaluations rather than
// re-instantiated per call (a fresh `new Prando()` per evalExpNoFloor was pure
// per-call allocation, and {rng} is rare). Seeded once from Math.random at module
// load, so {rng} draws still vary between sessions.
const rngGenerator = new Prando();
let randomSourceOverride: (() => number) | undefined;

/** Temporarily routes {rng} expressions through a caller-owned deterministic source. */
export const setExpressionRandomSource = (source: (() => number) | undefined): (() => void) => {
  const previous = randomSourceOverride;
  randomSourceOverride = source;
  return () => {
    randomSourceOverride = previous;
  };
};

const nextExpressionRandom = (): number =>
  combatInput('expressions', () => randomSourceOverride?.() ?? rngGenerator.next(0, 1));

// A native-JS evaluator compiled from the parsed AST. Reads the same prepared
// scope object mathjs would, returning a plain number. Used to skip mathjs's
// typed-function dispatch (the dominant combat cost) for the small set of simple
// arithmetic/comparison/ternary/min/max expressions that game data actually uses.
type FastFn = (scope: Record<string, unknown>) => number;

/** The same AST compiled to read a lazy scope directly, with no prepared object. */
type FastLazyFn = (scope: LazyScope) => number;

/** Compiles one symbol read. The two flavours differ only in where they look. */
type SymbolReader = (name: string) => FastFn;

interface CompiledExp {
  parsed: MathNode;
  // SymbolNodes representing dot-notation accessors: 'obj.prop' → { full: 'obj__DOT__prop', obj, prop }
  dotSymbols: { full: string; obj: string; prop: string }[];
  // SymbolNodes that are plain unknown vars (need defaulting to 0 if missing from variables)
  plainSymbols: string[];
  // FunctionNodes referencing Math.X functions (need to inject Math.X into scope)
  mathFunctions: string[];
  // True when the original expression contained {rng}, which needs a fresh
  // Prando draw per evaluation.
  hasRng: boolean;
  // Native fast-path evaluator, or null when the AST uses a node/op we don't
  // replicate (then mathjs is used). Set to null if the first real evaluation
  // disagrees with mathjs, so a mismatch can never produce a wrong value.
  fast: FastFn | null;
  // True once `fast`'s output has been confirmed equal to mathjs on a real input.
  fastValidated: boolean;
  // The same AST compiled against a lazy scope. Validated separately: it is a
  // different closure tree reading a different source.
  fastLazy: FastLazyFn | null;
  fastLazyValidated: boolean;
}

// mathjs config epsilon for relational ops; replicated so fast comparisons match
// mathjs's nearlyEqual semantics exactly (not raw JS ===/>), independent of input.
const EPSILON = 1e-12;
export const nearlyEqual = (x: number, y: number): boolean => {
  if (x === y) return true;
  if (!isFinite(x) || !isFinite(y)) return false;
  return Math.abs(x - y) <= Math.max(Math.abs(x), Math.abs(y)) * EPSILON;
};

const toNum = (v: unknown): number => {
  if (typeof v === 'number') return v;
  if (typeof v === 'boolean') return v ? 1 : 0;
  const n = Number(v);
  return Number.isNaN(n) ? 0 : n;
};

// Coerces an arithmetic result into a finite number (NaN/Infinity -> 0). Applied
// to every fast-path operator so an undefined operand that escaped `toNum`
// (e.g. via arithmetic producing 0/0, or a future code path that returns
// undefined) can never leak NaN upward and silently break a downstream
// comparison.
export const safeNum = (v: number): number => (Number.isFinite(v) ? v : 0);

// Recursively compile a parsed mathjs node into a native evaluator, or return
// null for any node type / operator / function we do not handle exactly (the
// caller then falls back to mathjs). Operators that mathjs may resolve to
// non-number results (pow→complex, mod sign rules) are intentionally left to
// mathjs.
const buildFast = (node: MathNode, readSymbol: SymbolReader): FastFn | null => {
  switch (node.type) {
    case 'ConstantNode': {
      const raw = (node as ConstantNode).value;
      const v = typeof raw === 'boolean' ? (raw ? 1 : 0) : Number(raw);
      return Number.isNaN(v) ? null : () => v;
    }
    case 'SymbolNode':
      return readSymbol((node as SymbolNode).name);
    case 'ParenthesisNode':
      return buildFast((node as ParenthesisNode).content, readSymbol);
    case 'ConditionalNode': {
      const c = node as ConditionalNode;
      const cond = buildFast(c.condition, readSymbol);
      const t = buildFast(c.trueExpr, readSymbol);
      const f = buildFast(c.falseExpr, readSymbol);
      if (!cond || !t || !f) return null;
      return (s) => (cond(s) !== 0 ? t(s) : f(s));
    }
    case 'OperatorNode': {
      const o = node as OperatorNode;
      const built = o.args.map((arg) => buildFast(arg, readSymbol));
      if (built.some((a) => a === null)) return null;
      const a = built as FastFn[];
      switch (o.fn) {
        case 'add':
          return (s) => safeNum(a[0](s) + a[1](s));
        case 'subtract':
          return (s) => safeNum(a[0](s) - a[1](s));
        case 'multiply':
          return (s) => safeNum(a[0](s) * a[1](s));
        case 'divide':
          return (s) => safeNum(a[0](s) / a[1](s));
        case 'unaryMinus':
          return (s) => safeNum(-a[0](s));
        case 'unaryPlus':
          return (s) => safeNum(+a[0](s));
        case 'larger':
          return (s) => {
            const x = a[0](s);
            const y = a[1](s);
            return !nearlyEqual(x, y) && x > y ? 1 : 0;
          };
        case 'largerEq':
          return (s) => {
            const x = a[0](s);
            const y = a[1](s);
            return x >= y || nearlyEqual(x, y) ? 1 : 0;
          };
        case 'smaller':
          return (s) => {
            const x = a[0](s);
            const y = a[1](s);
            return x < y && !nearlyEqual(x, y) ? 1 : 0;
          };
        case 'smallerEq':
          return (s) => {
            const x = a[0](s);
            const y = a[1](s);
            return x <= y || nearlyEqual(x, y) ? 1 : 0;
          };
        case 'equal':
          return (s) => (nearlyEqual(a[0](s), a[1](s)) ? 1 : 0);
        case 'unequal':
          return (s) => (nearlyEqual(a[0](s), a[1](s)) ? 0 : 1);
        case 'and':
          return (s) => (a[0](s) !== 0 && a[1](s) !== 0 ? 1 : 0);
        case 'or':
          return (s) => (a[0](s) !== 0 || a[1](s) !== 0 ? 1 : 0);
        case 'not':
          return (s) => (a[0](s) === 0 ? 1 : 0);
        default:
          return null;
      }
    }
    case 'FunctionNode': {
      const fnNode = node as FunctionNode;
      const fnRef = fnNode.fn;
      const name = fnRef && fnRef.type === 'SymbolNode' ? (fnRef as SymbolNode).name : undefined;
      if (!name) return null;
      const built = fnNode.args.map((arg) => buildFast(arg, readSymbol));
      if (built.some((arg) => arg === null)) return null;
      const a = built as FastFn[];
      switch (name) {
        case 'min':
          if (a.length === 2) return (s) => Math.min(a[0](s), a[1](s));
          return (s) => {
            let m = Infinity;
            for (const f of a) m = Math.min(m, f(s));
            return m;
          };
        case 'max':
          if (a.length === 2) return (s) => Math.max(a[0](s), a[1](s));
          return (s) => {
            let m = -Infinity;
            for (const f of a) m = Math.max(m, f(s));
            return m;
          };
        case 'floor':
          return a.length === 1 ? (s) => Math.floor(a[0](s)) : null;
        case 'ceil':
          return a.length === 1 ? (s) => Math.ceil(a[0](s)) : null;
        case 'abs':
          return a.length === 1 ? (s) => Math.abs(a[0](s)) : null;
        case 'sqrt':
          return a.length === 1 ? (s) => Math.sqrt(a[0](s)) : null;
        case 'sign':
          return a.length === 1 ? (s) => Math.sign(a[0](s)) : null;
        default:
          return null;
      }
    }
    default:
      return null;
  }
};

/** Reads a prepared plain record, as the pre-built scope always did. */
const recordSymbolReader: SymbolReader = (name) => {
  // Dot accessors were rewritten to `obj__DOT__prop` before parsing. Resolve them
  // against the live `obj` object so the fast path can read the raw `variables`
  // dict directly without the scope pre-build injecting flat keys.
  const dot = name.indexOf(DOT_SEP);
  if (dot >= 0) {
    const obj = name.slice(0, dot);
    const prop = name.slice(dot + DOT_SEP.length);
    return (scope) => {
      const o = scope[obj];
      if (o && typeof o === 'object') {
        return toNum((o as Record<string, unknown>)[prop]);
      }
      // Flat-key fallback (tooltip seeding sets `obj.prop` as a flat key).
      return toNum(scope[name]);
    };
  }
  return (scope) => toNum(scope[name]);
};

/**
 * Reads a lazy scope directly, by interned id where the scope supports it. This is
 * what takes buildLazyScope off the hot path: an evaluation then allocates no
 * prepared object and hashes no variable names.
 *
 * Missing symbols resolve to 0, exactly as buildLazyScope seeded them. That matters
 * beyond arithmetic: `missing == 0` has to stay true, which it would not if the
 * absence leaked through as NaN.
 */
const lazySymbolReader: SymbolReader = (name) => {
  const dot = name.indexOf(DOT_SEP);
  if (dot >= 0) {
    const obj = name.slice(0, dot);
    const prop = name.slice(dot + DOT_SEP.length);
    return ((scope: LazyScope) => {
      const target = scope.getObject(obj);
      if (target !== undefined) {
        const p = readVar(target, prop);
        if (p !== undefined) return p;
      }
      return 0;
    }) as unknown as FastFn;
  }
  const id = internSymbol(name);
  return ((scope: LazyScope) => {
    const v = scope.getById !== undefined ? scope.getById(id) : scope.get(name);
    return v === undefined ? 0 : v;
  }) as unknown as FastFn;
};

// Compiled-expression cache. Expressions in data files are static so this
// plateaus quickly. Cap as a safety net for runtime-generated expressions
// (mods, dynamic content).
const compileCache = new Map<string, CompiledExp>();
const MAX_COMPILE_CACHE = 5000;

const compile = (exp: string): CompiledExp => {
  const parsed = parseExpression(exp);

  const dotSymbols: { full: string; obj: string; prop: string }[] = [];
  const plainSymbols: string[] = [];
  const mathFunctions: string[] = [];
  let hasRng = false;

  parsed.traverse((node, _path, parent) => {
    const named = node as MathNode & { name: string };
    if (node.type === 'SymbolNode') {
      if (named.name === RNG_SYMBOL) {
        hasRng = true;
        return;
      }
      if (
        parent?.type === 'FunctionNode' &&
        (parent as FunctionNode).fn === node &&
        typeof Math[named.name as keyof Math] === 'function'
      ) {
        return;
      }
      if (named.name.includes(DOT_SEP)) {
        const parts = named.name.split(DOT_SEP);
        if (parts.length === 2) {
          dotSymbols.push({ full: named.name, obj: parts[0], prop: parts[1] });
          return;
        }
      }
      plainSymbols.push(named.name);
    } else if (node.type === 'FunctionNode') {
      const mathKey = named.name as keyof Math;
      if (Math[mathKey]) {
        mathFunctions.push(named.name);
      }
    }
  });

  // {rng} is non-deterministic per eval, so never fast-path it (must keep mathjs's
  // scope-injected draw semantics; trivial share of calls anyway).
  const fast = hasRng ? null : buildFast(parsed, recordSymbolReader);
  const fastLazy = hasRng
    ? null
    : (buildFast(parsed, lazySymbolReader) as unknown as FastLazyFn | null);

  return {
    parsed,
    dotSymbols,
    plainSymbols: [...new Set(plainSymbols)],
    mathFunctions,
    hasRng,
    fast,
    fastValidated: false,
    fastLazy,
    fastLazyValidated: false,
  };
};

const getCompiled = (exp: string): CompiledExp => {
  let compiled = compileCache.get(exp);
  if (compiled === undefined) {
    if (compileCache.size >= MAX_COMPILE_CACHE) {
      // Drop the oldest entry. Map preserves insertion order.
      const first = compileCache.keys().next().value;
      if (first !== undefined) compileCache.delete(first);
    }
    compiled = compile(exp);
    compileCache.set(exp, compiled);
  }
  return compiled;
};

/**
 * Returns the variable names an expression reads. Callers that cache an
 * expression's result use this to know which inputs, when they change, could
 * change that result: only those variables need watching. Plain symbols and the
 * object half of dot-notation accessors (`obj.prop` -> `obj`) are included;
 * constants and Math functions are not. Empty and pure-numeric expressions have
 * no dependencies (their value never changes). Mirrors the fast-path checks in
 * {@link evalExpNoFloor} so the dependency set matches what evaluation reads.
 */
export const getExpressionDependencies = (exp: string): string[] => {
  if (exp === '' || !isNaN(Number(exp))) {
    return [];
  }

  // A condition is frequently a bare flag name, including names with spaces such
  // as "Feiteng Resistant". evalExpNoFloor resolves those via a direct
  // `variables[exp]` lookup before it ever parses, so the dependency is the
  // whole string. With no operator there is nothing to parse, and parsing would
  // wrongly split the name into implicit-multiplication symbols ("Feiteng",
  // "Resistant") that never match the real flag key. Mirror the early-out.
  if (!hasExpressionSyntax(exp)) {
    return [exp];
  }

  try {
    const compiled = getCompiled(exp);
    const deps = new Set<string>(compiled.plainSymbols);
    for (const ds of compiled.dotSymbols) {
      deps.add(ds.obj);
    }
    return [...deps];
  } catch {
    // Not a parseable expression after all; treat it as a direct flag-name key.
    return [exp];
  }
};

// Builds a minimal plain-object scope for a lazy CombatVariables source: only the
// symbols the expression actually names are pulled (each computed on first access),
// so an expression referencing 3 vars touches 3 vars, not the whole ~200-key set.
// The shape matches what the fast closures and mathjs read from a plain record.
const buildLazyScope = (cv: LazyScope, compiled: CompiledExp): Record<string, unknown> => {
  const scope: Record<string, unknown> = {};
  for (const sym of compiled.plainSymbols) {
    const val = cv.get(sym);
    scope[sym] = val === undefined ? 0 : val;
  }
  for (const ds of compiled.dotSymbols) {
    const obj = cv.getObject(ds.obj);
    let value = 0;
    if (obj) {
      const p = readVar(obj, ds.prop);
      if (p !== undefined) value = p;
    }
    scope[ds.full] = value;
  }
  for (const fnName of compiled.mathFunctions) {
    scope[fnName] = Math[fnName as keyof Math] as unknown;
  }
  if (compiled.hasRng) {
    scope[RNG_SYMBOL] = nextExpressionRandom();
  }
  return scope;
};

export const evalExpNoFloor = (exp: string, variables: VariableScope): number => {
  if (exp === '') {
    return 0;
  }

  const asNum = Number(exp);
  if (!isNaN(asNum)) {
    return asNum;
  }

  const asVar = readVar(variables, exp);
  if (asVar !== undefined) {
    return asVar;
  }

  // Lazy source: build a scope containing only the symbols the expression names,
  // then run the same fast-path / validation / mathjs pipeline on it.
  if (isLazyScope(variables)) {
    try {
      const compiled = getCompiled(exp);

      // Validated: read the scope directly, allocating no prepared object.
      if (compiled.fastLazy && compiled.fastLazyValidated) {
        const fastResult = compiled.fastLazy(variables);
        return Number.isNaN(fastResult) ? 0 : fastResult;
      }

      const scope = buildLazyScope(variables, compiled);

      if (compiled.fastLazy) {
        const fastResult = compiled.fastLazy(variables);
        let reference = compiled.parsed.evaluate(scope);
        if (typeof reference === 'boolean') reference = reference ? 1 : 0;
        if (typeof reference !== 'number' || isNaN(reference)) reference = 0;
        const fastNorm = Number.isNaN(fastResult) ? 0 : fastResult;
        if (fastNorm === reference) {
          compiled.fastLazyValidated = true;
        } else {
          compiled.fastLazy = null;
        }
        return reference;
      }
      let result = compiled.parsed.evaluate(scope);
      if (typeof result === 'boolean') {
        result = result ? 1 : 0;
      }
      if (isNaN(result)) {
        result = 0;
      }
      return result;
    } catch (error) {
      console.error('Invalid expression: ' + exp);
      throw error;
    }
  }

  const record = variables as Record<string, unknown>;

  try {
    const compiled = getCompiled(exp);

    // Validated fast path: the native closure reads `variables` directly, resolving
    // dot accessors and defaulting missing symbols to 0 itself, so we skip building
    // a scope entirely. That avoids the `{ ...variables }` spread (~150 keys) the
    // scope build does whenever an expression references an absent buff, which was
    // the real cost here rather than the evaluation itself.
    if (compiled.fast && compiled.fastValidated) {
      const fastResult = compiled.fast(record);
      return Number.isNaN(fastResult) ? 0 : fastResult;
    }

    // Build the eval scope (needed for mathjs: the fallback path and the one-time
    // fast-path validation). When injecting defaults or functions, copy only
    // symbols this expression reads. A map save can contain tens of thousands
    // of item flags, none of which matter to a two-variable condition.
    let scope = record;
    let copied = false;
    const ensureScope = () => {
      if (!copied) {
        scope = Object.fromEntries<unknown>(
          compiled.plainSymbols
            .filter((symbol) => Object.prototype.propertyIsEnumerable.call(record, symbol))
            .map((symbol) => [symbol, record[symbol]]),
        );
        copied = true;
      }
      return scope;
    };

    if (compiled.hasRng) {
      // One shared Prando, advanced per {rng} evaluation. Only drawn when the
      // expression actually uses {rng} (the vast majority do not), and reused
      // rather than re-instantiated per call.
      ensureScope()[RNG_SYMBOL] = nextExpressionRandom();
    }

    for (const ds of compiled.dotSymbols) {
      const objVal = record[ds.obj];
      let value = 0;
      if (objVal && typeof objVal === 'object') {
        value = toNum(Reflect.get(objVal, ds.prop));
      }
      ensureScope()[ds.full] = value;
    }

    for (const sym of compiled.plainSymbols) {
      // Match the fast reader's numeric coercion before mathjs validation or
      // fallback. Text values from saved/mod scopes must not reach mathjs's
      // numeric comparisons, which throw instead of defaulting them to zero.
      const value = record[sym];
      if (!value || typeof value !== 'number') {
        // Missing flags and buff stacks legitimately default to zero.
        if (value !== undefined && typeof value !== 'number') {
          console.error(
            "Invalid variable value! Expected 'number' but got '",
            typeof value,
            "' for '",
            sym,
            "'",
          );
        }
        ensureScope()[sym] = value ? toNum(value) : 0;
      }
    }

    for (const fnName of compiled.mathFunctions) {
      ensureScope()[fnName] = Math[fnName as keyof Math] as unknown;
    }

    // First real evaluation of a fast-path-eligible expression: confirm the native
    // closure (reading `variables` directly, as the validated path will) matches
    // mathjs, and only then trust it. Any disagreement permanently disables the
    // closure for that expression, so a fast-path bug can never yield a wrong
    // value, only fall back to mathjs.
    if (compiled.fast) {
      const fastResult = compiled.fast(record);
      let reference = compiled.parsed.evaluate(scope);
      if (typeof reference === 'boolean') reference = reference ? 1 : 0;
      if (typeof reference !== 'number' || isNaN(reference)) reference = 0;
      const fastNorm = Number.isNaN(fastResult) ? 0 : fastResult;
      if (fastNorm === reference) {
        compiled.fastValidated = true;
      } else {
        compiled.fast = null;
      }
      return reference;
    }

    let result = compiled.parsed.evaluate(scope);
    // Comparison / logical expressions (e.g. `a == b`, `x and y`) evaluate to a
    // boolean in mathjs. Coerce to 1/0 so callers always get a number (matching
    // evalExp, which masks this via Math.floor). Without this, a false result
    // leaks through as the boolean `false`, and downstream `!== 0` truthiness
    // checks treat it as truthy.
    if (typeof result === 'boolean') {
      result = result ? 1 : 0;
    }
    if (isNaN(result)) {
      result = 0;
    }
    return result;
  } catch (error) {
    console.error('Invalid expression: ' + exp);
    throw error;
  }
};

export const evalExp = (exp: string, variables: VariableScope): number => {
  return Math.floor(evalExpNoFloor(exp, variables));
};

export const evalExpWithCatch = (
  exp: string,
  variables: VariableScope,
  fallback: number,
): number => {
  try {
    return evalExp(exp, variables);
  } catch (error) {
    console.error(
      'Error evaluating expression:',
      exp,
      'with variables:',
      variables,
      'Error:',
      error,
    );
    return fallback;
  }
};
