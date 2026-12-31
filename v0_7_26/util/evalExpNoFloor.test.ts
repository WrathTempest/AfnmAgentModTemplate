import { expect, test, describe, vi } from 'vitest';
import { evaluate } from 'mathjs';
import {
  evalExpNoFloor,
  evalExp,
  evalExpWithCatch,
  getExpressionDependencies,
  nearlyEqual,
  safeNum,
} from './evalExpNoFloor';
import { compileToBytecode, runBytecode } from './expressionBytecode';

describe('non-numeric values in expression scopes (issue #12809)', () => {
  test('defaults text values to zero on both the first and cached comparisons', () => {
    const flags: Record<string, number> = JSON.parse('{"stage_12809": "Late"}');
    for (let repeat = 0; repeat < 3; repeat++) {
      expect(evalExpNoFloor('stage_12809 >= 1', flags)).toBe(0);
      expect(evalExpNoFloor('stage_12809 == 0', flags)).toBe(1);
    }
    expect(evalExpNoFloor('stage_12809 >= 1', { stage_12809: 2 })).toBe(1);
    expect(flags).toEqual({ stage_12809: 'Late' });
  });

  test('normalizes text in dot accessors and mathjs fallback expressions', () => {
    const flags: Record<string, number> = JSON.parse(
      '{"entity_12809": {"stage": "Late"}, "fallback_12809": "Late"}',
    );
    for (let repeat = 0; repeat < 3; repeat++) {
      expect(evalExpNoFloor('entity_12809.stage >= 1', flags)).toBe(0);
      expect(evalExpNoFloor('fallback_12809 ^ 2 + 1', flags)).toBe(1);
    }
  });
});

describe('large map condition scopes', () => {
  test('reads only expression dependencies when adding functions or missing variables', () => {
    const flags = new Proxy<Record<string, number>>(
      { map_scope_value_12730: 81 },
      {
        ownKeys: () => {
          throw new Error('Enumerated the full save flag record');
        },
        get: (target, key, receiver) => {
          if (key === 'unrelated_item') throw new Error('Read an unrelated item flag');
          return Reflect.get(target, key, receiver);
        },
      },
    );
    for (let repeat = 0; repeat < 3; repeat++) {
      expect(evalExpNoFloor('sqrt(map_scope_value_12730) + map_scope_missing_12730', flags)).toBe(
        9,
      );
      expect(evalExpNoFloor('map_scope_value_12730 ^ 2 + {rng} * 0', flags)).toBe(6561);
    }
    expect(flags.map_scope_missing_12730).toBeUndefined();
  });

  test('preserves named values, zero defaults and math fallback behavior', () => {
    const flags = Object.freeze({ map_scope_zero_12730: 0, map_scope_value_12730: 25 });
    expect(
      evalExpNoFloor(
        'max(map_scope_value_12730, map_scope_zero_12730) ^ 2 + missing_flag_12730',
        flags,
      ),
    ).toBe(625);
    expect(evalExpNoFloor('map_scope_value_12730 % 7 + missing_flag_12730', flags)).toBe(4);
    expect(flags).toEqual({ map_scope_zero_12730: 0, map_scope_value_12730: 25 });
  });
});

describe('evalExpNoFloor', () => {
  test('does not report math functions as expression dependencies', () => {
    expect(getExpressionDependencies('max(Sunlight, Moonlight)')).toEqual([
      'Sunlight',
      'Moonlight',
    ]);
  });

  test('Empty string returns 0', () => {
    expect(evalExpNoFloor('', {})).toBe(0);
  });

  test('Simple numeric strings', () => {
    expect(evalExpNoFloor('42', {})).toBe(42);
    expect(evalExpNoFloor('3.14', {})).toBe(3.14);
    expect(evalExpNoFloor('-10', {})).toBe(-10);
    expect(evalExpNoFloor('0', {})).toBe(0);
  });

  test('Variable lookups', () => {
    expect(evalExpNoFloor('x', { x: 100 })).toBe(100);
    expect(evalExpNoFloor('power', { power: 250.5 })).toBe(250.5);
    expect(evalExpNoFloor('neg', { neg: -50 })).toBe(-50);
  });

  test('Basic arithmetic operations', () => {
    expect(evalExpNoFloor('2 + 3', {})).toBe(5);
    expect(evalExpNoFloor('10 - 4', {})).toBe(6);
    expect(evalExpNoFloor('5 * 6', {})).toBe(30);
    expect(evalExpNoFloor('20 / 4', {})).toBe(5);
    expect(evalExpNoFloor('2 ^ 3', {})).toBe(8);
  });

  test('Arithmetic with variables', () => {
    expect(evalExpNoFloor('x + y', { x: 10, y: 20 })).toBe(30);
    expect(evalExpNoFloor('x * y', { x: 5, y: 4 })).toBe(20);
    expect(evalExpNoFloor('x - y', { x: 100, y: 30 })).toBe(70);
    expect(evalExpNoFloor('power / 2', { power: 50 })).toBe(25);
  });

  test('Complex expressions', () => {
    expect(evalExpNoFloor('(2 + 3) * 4', {})).toBe(20);
    expect(evalExpNoFloor('10 + 5 * 2', {})).toBe(20);
    expect(evalExpNoFloor('(x + y) * z', { x: 2, y: 3, z: 4 })).toBe(20);
    expect(evalExpNoFloor('x^2 + y^2', { x: 3, y: 4 })).toBe(25);
  });

  test('Math functions', () => {
    expect(evalExpNoFloor('sqrt(16)', {})).toBe(4);
    expect(evalExpNoFloor('abs(-5)', {})).toBe(5);
    expect(evalExpNoFloor('max(10, 20)', {})).toBe(20);
    expect(evalExpNoFloor('min(10, 20)', {})).toBe(10);
    expect(evalExpNoFloor('floor(3.9)', {})).toBe(3);
    expect(evalExpNoFloor('ceil(3.1)', {})).toBe(4);
    expect(evalExpNoFloor('round(3.5)', {})).toBe(4);
  });

  test('Math functions with variables', () => {
    expect(evalExpNoFloor('sqrt(x)', { x: 25 })).toBe(5);
    expect(evalExpNoFloor('max(x, y)', { x: 15, y: 30 })).toBe(30);
    expect(evalExpNoFloor('abs(damage)', { damage: -100 })).toBe(100);
  });

  test('Logical operators converted to and/or', () => {
    expect(evalExpNoFloor('1 && 1', {})).toBe(1);
    expect(evalExpNoFloor('1 && 0', {})).toBe(0);
    expect(evalExpNoFloor('0 || 1', {})).toBe(1);
    expect(evalExpNoFloor('0 || 0', {})).toBe(0);
  });

  test('Comparison operators', () => {
    expect(evalExpNoFloor('5 > 3', {})).toBe(1);
    expect(evalExpNoFloor('3 > 5', {})).toBe(0);
    expect(evalExpNoFloor('5 >= 5', {})).toBe(1);
    expect(evalExpNoFloor('3 < 5', {})).toBe(1);
    expect(evalExpNoFloor('5 <= 5', {})).toBe(1);
    expect(evalExpNoFloor('5 == 5', {})).toBe(1);
    expect(evalExpNoFloor('5 != 3', {})).toBe(1);
  });

  test('Comparison with variables', () => {
    expect(evalExpNoFloor('x > y', { x: 10, y: 5 })).toBe(1);
    expect(evalExpNoFloor('x < y', { x: 10, y: 5 })).toBe(0);
    expect(evalExpNoFloor('health >= maxHealth', { health: 100, maxHealth: 100 })).toBe(1);
  });

  test('Undefined variables default to 0', () => {
    const errors = vi.spyOn(console, 'error').mockImplementation(() => {});
    try {
      for (let repeat = 0; repeat < 3; repeat++) {
        expect(evalExpNoFloor('missing_tooltip_flag + 5', {})).toBe(5);
        expect(evalExpNoFloor('unknown_tooltip_buff * 10', {})).toBe(0);
        expect(evalExpNoFloor('a + b + c', { b: 10 })).toBe(10);
        expect(evalExpNoFloor('missing_tooltip_fallback ^ 2 + 1', {})).toBe(1);
      }
      expect(errors).not.toHaveBeenCalled();
    } finally {
      errors.mockRestore();
    }
  });

  test('NaN results return 0', () => {
    expect(evalExpNoFloor('0 / 0', {})).toBe(0);
  });

  test('Decimal precision', () => {
    expect(evalExpNoFloor('0.1 + 0.2', {})).toBeCloseTo(0.3);
    expect(evalExpNoFloor('3.75 * 2.5', {})).toBe(9.375);
  });

  test('Nested operations', () => {
    expect(evalExpNoFloor('sqrt(x^2 + y^2)', { x: 3, y: 4 })).toBe(5);
    expect(evalExpNoFloor('max(abs(x), abs(y))', { x: -10, y: 5 })).toBe(10);
  });

  test('Complex game-like expressions', () => {
    const stats = { attack: 100, defense: 50, level: 10, multiplier: 1.5 };

    expect(evalExpNoFloor('attack * multiplier', stats)).toBe(150);
    expect(evalExpNoFloor('(attack - defense) * level', stats)).toBe(500);
    expect(evalExpNoFloor('max(attack, defense) + level', stats)).toBe(110);
    expect(evalExpNoFloor('sqrt(level) * attack', stats)).toBeCloseTo(316.227);
  });

  test('Ternary-like expressions with logical operators', () => {
    // Note: mathjs evaluates logical operators differently - (true && 100) returns true, not 100
    expect(evalExpNoFloor('(x > 10) ? 100 : 50', { x: 15 })).toBe(100);
    expect(evalExpNoFloor('(x > 10) ? 100 : 50', { x: 5 })).toBe(50);
  });

  test('Mixed operations', () => {
    expect(evalExpNoFloor('(x + y) * 2 + sqrt(z)', { x: 3, y: 7, z: 16 })).toBe(24);
    expect(evalExpNoFloor('max(x * 2, y / 2) + 10', { x: 5, y: 40 })).toBe(30);
  });

  test('sub-variables', () => {
    expect(
      evalExpNoFloor('player.power * 2', {
        player: { power: 50 },
      } as unknown as Record<string, number>),
    ).toBe(100);
    expect(evalExpNoFloor('player.power * 2', {})).toBe(0);
  });
});

// The native fast-path compiler (buildFast in evalExpNoFloor) must produce exactly
// what mathjs would. evalExpNoFloor validates the fast path against mathjs on the
// FIRST evaluation of each distinct expression and uses the fast path thereafter,
// so calling twice exercises both the validate path and the trusted fast path.
// Every case is also compared against a direct mathjs evaluation (normalised the
// same way the module normalises: boolean -> 1/0, non-number/NaN -> 0).
describe('evalExpNoFloor fast-path equals mathjs', () => {
  const normalise = (raw: unknown): number => {
    if (typeof raw === 'boolean') return raw ? 1 : 0;
    if (typeof raw !== 'number' || Number.isNaN(raw)) return 0;
    return raw;
  };

  // Real combat expressions sampled from the laggy build, plus operator/function
  // coverage. Each var set provides every symbol so the mathjs reference does not
  // throw on undefined symbols (the module defaults missing symbols to 0).
  const cases: { exp: string; vars: Record<string, number> }[] = [
    // Real combat scaling equations.
    { exp: '1 + (stacks >= 90) * 0.5', vars: { stacks: 90 } },
    { exp: '1 + (stacks >= 90) * 0.5', vars: { stacks: 89 } },
    { exp: '1 + (stacks >= 90) * 0.5', vars: { stacks: 200 } },
    { exp: 'Storm_Aspect * 0.1', vars: { Storm_Aspect: 37 } },
    { exp: '1 + (Golden_Se_Infusion ? 0.3 : 0)', vars: { Golden_Se_Infusion: 1 } },
    { exp: '1 + (Golden_Se_Infusion ? 0.3 : 0)', vars: { Golden_Se_Infusion: 0 } },
    {
      exp: 'maxhp * (min(5, Blood_Reservoir * 0.005) + min(5, Blood_Corruption * 0.05))',
      vars: { maxhp: 1000, Blood_Reservoir: 2000, Blood_Corruption: 50 },
    },
    { exp: 'unique_Inscription >= 3', vars: { unique_Inscription: 3 } },
    { exp: 'unique_Inscription >= 3', vars: { unique_Inscription: 2 } },
    {
      exp: 'min(Puppet_Polarization, 1) * 5 + min(Puppet_Polarization__Inversion, 1) * -5',
      vars: { Puppet_Polarization: 0.5, Puppet_Polarization__Inversion: 1 },
    },
    { exp: 'floor(stacks / 3) * (1 + floor(stacks / 30) * 0.5)', vars: { stacks: 90 } },
    { exp: 'Rot > 0', vars: { Rot: 0 } },
    { exp: 'Rot > 0', vars: { Rot: 4 } },
    {
      exp: '(Dancing_Sword_Boost ? 2 : 1) * (1 + 0.1 * temper)',
      vars: { Dancing_Sword_Boost: 1, temper: 5 },
    },
    {
      exp: '(Dancing_Sword_Boost ? 2 : 1) * (1 + 0.1 * temper)',
      vars: { Dancing_Sword_Boost: 0, temper: 5 },
    },
    { exp: 'floor(stacks / 30) != fungalGrowth', vars: { stacks: 90, fungalGrowth: 3 } },
    { exp: 'floor(stacks / 30) != fungalGrowth', vars: { stacks: 90, fungalGrowth: 2 } },
    { exp: 'ceil(damagePercent / 3)', vars: { damagePercent: 7 } },
    // Operator / function coverage.
    { exp: '2 + 3 * 4 - 1', vars: {} },
    { exp: '(a + b) * c / d', vars: { a: 2, b: 3, c: 8, d: 4 } },
    { exp: '-x + 5', vars: { x: 3 } },
    { exp: '5 * -2', vars: {} },
    { exp: 'a < b', vars: { a: 1, b: 2 } },
    { exp: 'a <= b', vars: { a: 2, b: 2 } },
    { exp: 'a == b', vars: { a: 5, b: 5 } },
    { exp: 'a == b', vars: { a: 5, b: 6 } },
    { exp: 'x and y', vars: { x: 1, y: 0 } },
    { exp: 'x and y', vars: { x: 1, y: 3 } },
    { exp: 'x or y', vars: { x: 0, y: 0 } },
    { exp: 'x or y', vars: { x: 0, y: 2 } },
    { exp: 'not x', vars: { x: 0 } },
    { exp: 'not x', vars: { x: 7 } },
    { exp: 'max(a, b, c)', vars: { a: 1, b: 9, c: 4 } },
    { exp: 'abs(w)', vars: { w: -12 } },
    { exp: 'sqrt(s)', vars: { s: 81 } },
    { exp: 'sign(n)', vars: { n: -3 } },
    { exp: 'min(a, b)', vars: { a: 0.5, b: 0.25 } },
  ];

  for (const { exp, vars } of cases) {
    test(`${exp}  |  ${JSON.stringify(vars)}`, () => {
      const reference = normalise(evaluate(exp, { ...vars }));
      const first = evalExpNoFloor(exp, { ...vars }); // validates fast path vs mathjs
      const second = evalExpNoFloor(exp, { ...vars }); // uses trusted fast path
      expect(first).toBeCloseTo(reference, 9);
      expect(second).toBeCloseTo(reference, 9);
    });
  }
});

describe('evalExp', () => {
  test('Floors the result of evalExpNoFloor', () => {
    expect(evalExp('3.9', {})).toBe(3);
    expect(evalExp('7.1', {})).toBe(7);
    expect(evalExp('10 / 3', {})).toBe(3);
    expect(evalExp('sqrt(10)', {})).toBe(3);
  });

  test('Works with variables', () => {
    expect(evalExp('x * 1.5', { x: 10 })).toBe(15);
    expect(evalExp('damage * 0.75', { damage: 100 })).toBe(75);
  });

  test('Negative values floor correctly', () => {
    expect(evalExp('-3.9', {})).toBe(-4);
    expect(evalExp('-7.1', {})).toBe(-8);
  });
});

describe('evalExpWithCatch', () => {
  test('Returns result on success', () => {
    expect(evalExpWithCatch('5 + 5', {}, 0)).toBe(10);
    expect(evalExpWithCatch('x * 2', { x: 10 }, 0)).toBe(20);
  });

  test('Returns fallback on error', () => {
    expect(evalExpWithCatch('invalid expression @@#', {}, 999)).toBe(999);
    expect(evalExpWithCatch('', {}, 42)).toBe(0); // Empty string is valid, returns 0
  });

  test('Floors result like evalExp', () => {
    expect(evalExpWithCatch('10.7', {}, 0)).toBe(10);
    expect(evalExpWithCatch('x / 3', { x: 10 }, 0)).toBe(3);
  });
});

/**
 * primitives and nothing else: the parser and the closure builder stay here,
 * because the sim never sees an expression string.
 *
 * They are worth their own cases because every arithmetic op and every
 * comparison in the bytecode interpreter is defined in terms of one of them, so
 * a difference here is a difference everywhere at once.
 */
describe('the shared primitives: the port block', () => {
  test('safeNum collapses both infinities and NaN to zero (case 1)', () => {
    expect(safeNum(5)).toBe(5);
    expect(safeNum(Infinity)).toBe(0);
    expect(safeNum(-Infinity)).toBe(0);
    expect(safeNum(NaN)).toBe(0);
  });

  test('safeNum leaves negative zero alone (case 2)', () => {
    // Number.isFinite(-0) is true, so it passes through with its sign. That sign
    // survives into sign() and out of the interpreter.
    expect(Object.is(safeNum(-0), -0)).toBe(true);
  });

  test('nearlyEqual scales its tolerance by the LARGER magnitude (case 3)', () => {
    expect(nearlyEqual(1, 1.0000000000001)).toBe(true);
    expect(nearlyEqual(1, 1.000000000001)).toBe(false);
    // Relative, so the same absolute gap that is equal at 1e6 is not at 1.
    expect(nearlyEqual(1000000, 1000000.0000001)).toBe(true);
    expect(nearlyEqual(1, 1.0000001)).toBe(false);
  });

  test('nearlyEqual has no absolute floor near zero (case 4)', () => {
    // max(|0|, |1e-300|) * 1e-12 is 1e-312, and the gap is 1e-300. Anything
    // non-zero is unequal to zero, however small.
    expect(nearlyEqual(0, 1e-300)).toBe(false);
    expect(nearlyEqual(0, 0)).toBe(true);
    expect(nearlyEqual(0, -0)).toBe(true);
  });

  test('the identity test comes FIRST, so infinities are equal to themselves (case 5)', () => {
    // `x === y` is checked before the isFinite guard, so this is true. Reordering
    // the two lines would make it false, which is the whole reason to pin it.
    expect(nearlyEqual(Infinity, Infinity)).toBe(true);
    expect(nearlyEqual(-Infinity, -Infinity)).toBe(true);
    // Mixed or differing infinities fall through to the guard and are not equal.
    expect(nearlyEqual(Infinity, -Infinity)).toBe(false);
    expect(nearlyEqual(Infinity, 1e308)).toBe(false);
  });

  test('NaN is equal to nothing, itself included (case 6)', () => {
    expect(nearlyEqual(NaN, NaN)).toBe(false);
    expect(nearlyEqual(NaN, 0)).toBe(false);
  });
});

/**
 * `evalExpNoFloor` resolves in four ordered steps, and only the fourth is the
 * compiled program. The first three were untested here, which let the Rust port
 * ship with none of them: it ran the bytecode and nothing else.
 *
 * Step 3 is the one that matters. A buff name is a variable name, buff names
 * contain spaces, and mathjs reads `Golden Aura` as `Golden * Aura`. The whole
 * string is looked up as a key BEFORE anything is parsed, so the flag resolves.
 * `getExpressionDependencies` already mirrors this early-out (see its comment on
 * "Feiteng Resistant"); the evaluator's own copy of it had no test.
 */
describe('the four resolution steps, in order: the port block', () => {
  // `Golden Aura` is a real stance-rule condition, from goldenTigerFist.ts.
  const AURA = 'Golden Aura';

  test('step 1: the empty string is 0, before the scope is consulted (case 7)', () => {
    expect(evalExpNoFloor('', {})).toBe(0);
    // Even when something is keyed under the empty string.
    expect(evalExpNoFloor('', { '': 42 })).toBe(0);
  });

  test('step 2: a numeric string is its own value, beating a key of the same spelling (case 8)', () => {
    expect(evalExpNoFloor('5', { '5': 42 })).toBe(5);
    expect(evalExpNoFloor('-10', {})).toBe(-10);
    expect(evalExpNoFloor('3.14', {})).toBe(3.14);
  });

  test('step 3: the WHOLE string resolves as a variable name before parsing (case 9)', () => {
    // The name has a space, so parsing it would implicit-multiply.
    expect(evalExpNoFloor(AURA, { [AURA]: 4, Golden: 7, Aura: 9 })).toBe(4);
    // Present but zero still short-circuits: readVar returns 0, not undefined.
    expect(evalExpNoFloor(AURA, { [AURA]: 0, Golden: 7, Aura: 9 })).toBe(0);
    // And it beats parsing even when the string IS a valid expression.
    expect(evalExpNoFloor('a + b', { 'a + b': 42, a: 1, b: 2 })).toBe(42);
  });

  test('step 4: an absent whole-string key falls through to the program (case 10)', () => {
    // No `Golden Aura` key, so mathjs parses it as a product.
    expect(evalExpNoFloor(AURA, { Golden: 7, Aura: 9 })).toBe(63);
    // With neither operand present the product is 0, which is why this divergence
    // stays invisible until the flag is actually held.
    expect(evalExpNoFloor(AURA, {})).toBe(0);
  });

  test('step 3 is not in the compiled program, so the program alone is wrong (case 11)', () => {
    // The evaluator and the bytecode disagree on this input BY DESIGN: the
    // bytecode is step 4 only. Anything running programs directly has to do
    // steps 1 to 3 itself first.
    const scope = { [AURA]: 4, Golden: 7, Aura: 9 };
    const program = compileToBytecode(AURA);
    expect(program).toBeDefined();
    expect(runBytecode(program!, scope)).toBe(63);
    expect(evalExpNoFloor(AURA, scope)).toBe(4);
  });

  test('a NaN result from the program is normalised to 0 (case 12)', () => {
    expect(evalExpNoFloor('0 / 0', {})).toBe(0);
    expect(evalExpNoFloor('sqrt(0 - 1)', {})).toBe(0);
  });

  test('evalExp floors what evalExpNoFloor returns, toward negative infinity (case 13)', () => {
    expect(evalExpNoFloor('x * 0.5', { x: 1 })).toBe(0.5);
    expect(evalExp('x * 0.5', { x: 1 })).toBe(0);
    expect(evalExpNoFloor('0 - x * 0.5', { x: 1 })).toBe(-0.5);
    expect(evalExp('0 - x * 0.5', { x: 1 })).toBe(-1);
  });
});
