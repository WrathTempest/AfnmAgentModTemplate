import { describe, expect, it } from 'vitest';
import { bytecodeCoverage, compileToBytecode, runBytecode } from './expressionBytecode';
import { evalExpNoFloor } from './evalExpNoFloor';

/**
 * The bytecode exists so the Rust sim can evaluate combat expressions without
 * calling back into JS. It is only useful if it agrees with the evaluator the game
 * actually uses, so every case here compares the two rather than asserting a
 * hand-written expected value: the existing evaluator is the oracle.
 */

const SCOPE: Record<string, number> = {
  power: 100,
  hp: 250,
  maxhp: 1000,
  stacks: 3,
  barrier: 0,
  defense: 42,
  weakness: 17,
  critchance: 55.5,
};

/** Expressions drawn from the shapes game data actually uses. */
const CASES: string[] = [
  '1',
  '0',
  '-5',
  '2 + 3',
  'power',
  'missingVariable',
  'power * 2',
  'power + stacks * 2',
  '(power + stacks) * 2',
  'hp / maxhp',
  'floor(power / 3)',
  'ceil(power / 3)',
  'abs(0 - power)',
  'sqrt(power)',
  'sign(0 - power)',
  'min(power, 50)',
  'max(power, 50)',
  'min(power, 50, 20)',
  'max(power, 50, 20, 300)',
  'power > 50',
  'power >= 100',
  'power < 50',
  'power <= 100',
  'power == 100',
  'power != 100',
  'stacks > 0 && power > 0',
  'stacks > 0 || power < 0',
  'stacks > 0 and power > 0',
  'stacks > 0 or power < 0',
  'not stacks',
  'stacks > 2 ? power : 0',
  'stacks > 99 ? power : maxhp',
  'hp < maxhp / 2 ? power * 2 : power',
  'floor(min(stacks, 5) * power / 100)',
  '1 - hp / maxhp',
  'power * (1 + stacks / 10)',
  'max(0, 100 - weakness)',
  'critchance >= 50 ? 1 : 0',
  'target.hp',
  'target.power * 2',
  'target.missing',
];

describe('expression bytecode', () => {
  it('agrees with evalExpNoFloor on every supported shape', () => {
    for (const exp of CASES) {
      const program = compileToBytecode(exp);
      expect(program, `should compile: ${exp}`).toBeDefined();
      if (!program) continue;
      const viaBytecode = runBytecode(program, SCOPE);
      const viaEvaluator = evalExpNoFloor(exp, SCOPE);
      expect(viaBytecode, `mismatch for: ${exp}`).toBe(viaEvaluator);
    }
  });

  it('agrees across a range of scope values, not just one', () => {
    // A single scope can hide a branch. Sweep values so both arms of every
    // comparison and conditional are exercised.
    for (const hp of [0, 1, 250, 999, 1000]) {
      for (const stacks of [0, 1, 3, 10]) {
        const scope = { ...SCOPE, hp, stacks };
        for (const exp of CASES) {
          const program = compileToBytecode(exp);
          if (!program) continue;
          expect(
            runBytecode(program, scope),
            `mismatch for "${exp}" hp=${hp} stacks=${stacks}`,
          ).toBe(evalExpNoFloor(exp, scope));
        }
      }
    }
  });

  it('divides by zero to 0, matching the compiled path combat actually runs', () => {
    // Deliberately pinned, because the two evaluators inside evalExpNoFloor disagree
    // here and which one answers depends on evaluation ORDER:
    //
    //   buildFast's closures wrap arithmetic in safeNum, so x/0 -> 0.
    //   mathjs returns Infinity.
    //
    // On an expression's first evaluation the two are compared. If that first call
    // happens to have a zero divisor they disagree, the fast path is discarded, and
    // that expression returns Infinity forever after. If the first call has a
    // non-zero divisor the fast path is validated, and a later zero divisor then
    // returns 0 without mathjs ever being consulted.
    //
    // Combat runs on the validated fast path for every expression it evaluates more
    // than once, so 0 is the behaviour in force in practice, and Infinity damage
    // would be far worse to inherit. The Rust sim adopts safeNum for the same
    // reason. Flagged as a pre-existing inconsistency worth resolving in the
    // evaluator itself, not something this lowering should paper over silently.
    const program = compileToBytecode('power / 0');
    expect(program).toBeDefined();
    expect(runBytecode(program!, SCOPE)).toBe(0);
  });

  it('refuses {rng}, which is not a pure function of the scope', () => {
    // A program has to be reproducible from its inputs alone for the Rust sim to
    // own it. {rng} draws per evaluation, so it must not lower.
    expect(compileToBytecode('{rng} * 10')).toBeUndefined();
  });

  it('reports the symbols a program reads', () => {
    const program = compileToBytecode('power + target.hp * stacks');
    expect(program).toBeDefined();
    // Used by the bake to know which variables a fight's expressions touch.
    expect(program!.symbols.length).toBeGreaterThan(0);
  });

  it('sizes its own stack correctly for deeply nested expressions', () => {
    const exp = 'max(min(power, hp), min(maxhp, stacks)) + max(defense, weakness)';
    const program = compileToBytecode(exp);
    expect(program).toBeDefined();
    expect(runBytecode(program!, SCOPE)).toBe(evalExpNoFloor(exp, SCOPE));
  });

  it('covers the shapes it claims to', () => {
    const report = bytecodeCoverage(CASES);
    expect(report.compiled).toBe(report.total);
  });
});

/**
 * transcribed there from 101.
 *
 * The suite above is oracle-based, which is the right way to prove the lowering.
 * It cannot prove the INTERPRETER, because a second interpreter written in a
 * language with different float built-ins can agree on all 41 shapes and still
 * differ on the handful below. Every one of these is a place where the obvious
 * Rust spelling gives a different answer.
 */
const value = (exp: string, scope: Record<string, number> = SCOPE): number => {
  const program = compileToBytecode(exp);
  expect(program, `should compile: ${exp}`).toBeDefined();
  return runBytecode(program!, scope);
};

describe('expression bytecode: the port block', () => {
  it('lets NaN reach the stack, and only guards it at the END (case 1)', () => {
    // sqrt has no safeNum around it, unlike every arithmetic op, so a negative
    // input pushes a real NaN. The final `Number.isNaN(result) ? 0` catches it.
    expect(value('sqrt(0 - 1)')).toBe(0);
  });

  it('turns that NaN into 0 at the first arithmetic op (case 2)', () => {
    // The NaN is destroyed mid-program, not carried to the end.
    //
    // A single op cannot show this: `sqrt(0 - 1) + 1` is 0 whether safeNum runs
    // or the final guard does. It takes a SECOND op, which sees a 0 rather than a
    // NaN and so produces a real number the final guard leaves alone.
    expect(value('sqrt(0 - 1) + 0 + 5')).toBe(5);
    // The one-op version, for contrast: same answer down either path.
    expect(value('sqrt(0 - 1) + 1')).toBe(0);
  });

  it('PROPAGATES NaN through min and max (case 3)', () => {
    // The single most dangerous case for the port. Math.min(NaN, 5) is NaN, so
    // these are 0 by the final guard. Rust's f64::min IGNORES NaN and returns 5,
    // so the natural spelling gives 5 here and passes every other case in the file.
    expect(value('min(sqrt(0 - 1), 5)')).toBe(0);
    expect(value('max(sqrt(0 - 1), 5)')).toBe(0);
    // And the n-ary path, which folds from an Infinity seed.
    expect(value('min(sqrt(0 - 1), 5, 7)')).toBe(0);
    expect(value('max(sqrt(0 - 1), 5, 7)')).toBe(0);
  });

  it('preserves signed zero through sign and unary minus (case 4)', () => {
    // Math.sign(0) is 0. Rust's f64::signum returns 1.0 for +0.0 and -1.0 for
    // -0.0, so it disagrees on both.
    expect(value('sign(0)')).toBe(0);
    expect(Object.is(value('-0'), -0)).toBe(true);
    // Subtraction produces a positive zero, so the two are not interchangeable.
    expect(Object.is(value('0 - 0'), -0)).toBe(false);
  });

  it('compares with a RELATIVE epsilon, so nothing is near zero (case 5)', () => {
    // nearlyEqual scales the tolerance by the larger magnitude. There is no
    // absolute floor, so a tiny number is not equal to zero however small it is.
    expect(value('1e-300 == 0')).toBe(0);
    expect(value('1 == 1.0000000000001')).toBe(1);
    expect(value('1 == 1.000000000001')).toBe(0);
  });

  it('excludes near-equality from > and < but includes it in >= and <= (case 6)', () => {
    expect(value('2 > 2.0000000000001')).toBe(0);
    expect(value('2 >= 2.0000000000001')).toBe(1);
    expect(value('2.0000000000001 < 2')).toBe(0);
    expect(value('2.0000000000001 <= 2')).toBe(1);
  });

  it('returns 1 or 0 from and/or, never the operand (case 7)', () => {
    // Not JavaScript's `||`, which would give 3 here.
    expect(value('0 or 3')).toBe(1);
    expect(value('1 and 0')).toBe(0);
    expect(value('not 5')).toBe(0);
    expect(value('not 0')).toBe(1);
  });

  it('reads a missing variable as 0, and a dot on a non-object as 0 (case 8)', () => {
    expect(value('missingVariable + 1')).toBe(1);
    // `a` is a number in this scope, so the property read finds nothing.
    expect(value('a.b', { a: 2 })).toBe(0);
  });

  it('runs only the taken arm of a conditional (case 9)', () => {
    // JumpIfFalse pops its test; Jump does not advance past its operand. Both
    // arms leave exactly one value, so the stack is balanced either way.
    expect(value('1 > 2 ? 10 : 20')).toBe(20);
    expect(value('2 > 1 ? 10 : 20')).toBe(10);
    // A conditional whose arms are themselves nested still sizes its stack right.
    expect(value('stacks > 2 ? min(power, 50) : max(power, 500)')).toBe(50);
  });

  it('has no power opcode, so `^` does not lower at all (case 10)', () => {
    // Worth pinning because Math.pow is the one transcendental the port is known
    // to disagree with V8 on. It cannot reach the sim, and should not be added
    // without settling that first.
    expect(compileToBytecode('2 ^ 3')).toBeUndefined();
  });
});
