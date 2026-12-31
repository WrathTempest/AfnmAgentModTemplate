import { describe, expect, test, it } from 'vitest';
import { evaluateScaling, isMaxHealthBasedScaling } from './evaluateScaling';
import type { Scaling } from '../types/stat';

const baseScaling = (value: number, overrides: Partial<Scaling> = {}): Scaling => ({
  value,
  stat: undefined,
  ...overrides,
});

describe('evaluateScaling - base value', () => {
  test('value-only scaling returns rounded value', () => {
    expect(evaluateScaling(baseScaling(5), {}, 1)).toBe(5);
    expect(evaluateScaling(baseScaling(15), {}, 1)).toBe(15);
    expect(evaluateScaling(baseScaling(0), {}, 1)).toBe(0);
  });

  test('negative value', () => {
    expect(evaluateScaling(baseScaling(-5), {}, 1)).toBe(-5);
    expect(evaluateScaling(baseScaling(-15), {}, 1)).toBe(-15);
  });
});

describe('evaluateScaling - stat scaling', () => {
  test('multiplies value by stat from variables', () => {
    const scaling = baseScaling(2, { stat: 'power' as const });
    expect(evaluateScaling(scaling, { power: 5 }, 1)).toBe(10);
  });

  test('missing stat variable defaults to 1 (no change)', () => {
    const scaling = baseScaling(10, { stat: 'power' as const });
    expect(evaluateScaling(scaling, {}, 1)).toBe(10);
  });
});

describe('evaluateScaling - scaling variable', () => {
  test('multiplies output by named variable', () => {
    const scaling = baseScaling(4, { scaling: 'stacks' });
    expect(evaluateScaling(scaling, { stacks: 3 }, 1)).toBe(12);
  });

  test('missing scaling variable defaults to 0', () => {
    const scaling = baseScaling(10, { scaling: 'stacks' });
    expect(evaluateScaling(scaling, {}, 1)).toBe(0);
  });
});

describe('evaluateScaling - eqn', () => {
  test('eqn expression multiplied onto output', () => {
    // value=10, eqn='power * 0.5' with power=4 => 10 * 2.0 = 20
    const scaling = baseScaling(10, { eqn: 'power * 0.5' });
    expect(evaluateScaling(scaling, { power: 4 }, 1)).toBe(20);
  });

  test('eqn=1 leaves value unchanged', () => {
    const scaling = baseScaling(7, { eqn: '1' });
    expect(evaluateScaling(scaling, {}, 1)).toBe(7);
  });
});

describe('evaluateScaling - additiveEqn', () => {
  test('additiveEqn adds to output after base calculation', () => {
    // value=10, additiveEqn='bonus' with bonus=5 => 10 + 5 = 15
    const scaling = baseScaling(10, { additiveEqn: 'bonus' });
    expect(evaluateScaling(scaling, { bonus: 5 }, 1)).toBe(15);
  });

  test('additiveEqn with 0 does not change output', () => {
    const scaling = baseScaling(10, { additiveEqn: '0' });
    expect(evaluateScaling(scaling, {}, 1)).toBe(10);
  });
});

describe('evaluateScaling - customScaling', () => {
  test('multiplies by (1 + multiplier * scalingVar)', () => {
    // value=10, multiplier=0.5, stacks=4 => 10 * (1 + 0.5 * 4) = 10 * 3 = 30
    const scaling = baseScaling(10, {
      customScaling: { multiplier: 0.5, scaling: 'stacks' },
    });
    expect(evaluateScaling(scaling, { stacks: 4 }, 1)).toBe(30);
  });

  test('zero stacks results in multiplier of 1 (no change)', () => {
    const scaling = baseScaling(10, {
      customScaling: { multiplier: 0.3, scaling: 'stacks' },
    });
    expect(evaluateScaling(scaling, { stacks: 0 }, 1)).toBe(10);
  });
});

describe('evaluateScaling - rounding', () => {
  test('output > 10 is floored', () => {
    // value=11.7 => output before rounding = 11.7 > 10, floor(11.7) = 11
    const scaling = baseScaling(11.7);
    expect(evaluateScaling(scaling, {}, 1)).toBe(11);
  });

  test('output < -10 is ceiled', () => {
    // value=-11.7 => output < -10, ceil(-11.7) = -11
    const scaling = baseScaling(-11.7);
    expect(evaluateScaling(scaling, {}, 1)).toBe(-11);
  });

  test('output in -10..10 rounded to 2 decimal places', () => {
    // 3.456 => toFixed(2) = "3.46" => 3.46
    const scaling = baseScaling(3.456);
    expect(evaluateScaling(scaling, {}, 1)).toBe(3.46);
  });

  test('roundToInteger rounds after item effectiveness and stack scaling', () => {
    const scaling = baseScaling(1, {
      scaling: 'stacks',
      isItem: true,
      roundToInteger: true,
    });
    expect(evaluateScaling(scaling, { stacks: 4, itemEffectiveness: -10 }, 1)).toBe(4);
    expect(evaluateScaling(scaling, { stacks: 1, itemEffectiveness: -10 }, 1)).toBe(1);
  });

  test('output in -10..10 that is whole number after rounding', () => {
    // 5.001 => toFixed(2) = "5.00" => 5.00 % 1 === 0 => floor(5.00) = 5
    const scaling = baseScaling(5.001);
    expect(evaluateScaling(scaling, {}, 1)).toBe(5);
  });
});

describe('evaluateScaling - max constraint', () => {
  test('positive max caps output at max value', () => {
    // value=20 (capped to max=15)
    const scaling = baseScaling(20, { max: baseScaling(15) });
    expect(evaluateScaling(scaling, {}, 1)).toBe(15);
  });

  test('output below positive max is not capped', () => {
    const scaling = baseScaling(10, { max: baseScaling(15) });
    expect(evaluateScaling(scaling, {}, 1)).toBe(10);
  });

  test('negative max raises minimum (prevents going too low)', () => {
    // value=-20, max=-15 (negative max = lower bound via Math.max)
    const scaling = baseScaling(-20, { max: baseScaling(-15) });
    expect(evaluateScaling(scaling, {}, 1)).toBe(-15);
  });

  test('ignoreMax bypasses cap', () => {
    const scaling = baseScaling(20, { max: baseScaling(15) });
    expect(evaluateScaling(scaling, {}, 1, undefined, true)).toBe(20);
  });
});

describe('evaluateScaling - divideByStanceLength', () => {
  test('output is floored-divided by stanceLength', () => {
    // value=20, stanceLength=3 => floor(20/3) = 6
    const scaling = baseScaling(20, { divideByStanceLength: true });
    expect(evaluateScaling(scaling, {}, 3)).toBe(6);
  });

  test('stanceLength=1 leaves output unchanged', () => {
    const scaling = baseScaling(20, { divideByStanceLength: true });
    expect(evaluateScaling(scaling, {}, 1)).toBe(20);
  });
});

describe('evaluateScaling - preMaxTransform', () => {
  test('preMaxTransform is applied before max clamp', () => {
    // value=10, preMaxTransform doubles it to 20, max=15 => clamps to 15
    const scaling = baseScaling(10, { max: baseScaling(15) });
    const double = (v: number) => v * 2;
    expect(evaluateScaling(scaling, {}, 1, double)).toBe(15);
  });

  test('preMaxTransform with no max', () => {
    const scaling = baseScaling(5);
    const negate = (v: number) => -v;
    expect(evaluateScaling(scaling, {}, 1, negate)).toBe(-5);
  });
});

describe('evaluateScaling - combined', () => {
  test('stat + customScaling + additiveEqn all apply', () => {
    // value=2, stat=power(3) => 6, customScaling multiplier=0.5 stacks=2 => 6*(1+1)=12, additiveEqn=bonus(3) => 15
    const scaling = baseScaling(2, {
      stat: 'power' as const,
      customScaling: { multiplier: 0.5, scaling: 'stacks' },
      additiveEqn: 'bonus',
    });
    expect(evaluateScaling(scaling, { power: 3, stacks: 2, bonus: 3 }, 1)).toBe(15);
  });
});

describe('isMaxHealthBasedScaling', () => {
  test('detects direct and expression-based max-health scaling', () => {
    expect(isMaxHealthBasedScaling(baseScaling(0.1, { stat: 'maxhp' }))).toBe(true);
    expect(isMaxHealthBasedScaling(baseScaling(30, { eqn: '0.01 * maxhp' }))).toBe(true);
    expect(isMaxHealthBasedScaling(baseScaling(1, { additiveEqn: 'target.maxhp * 0.05' }))).toBe(
      true,
    );
  });

  test('does not classify flat or power-based scaling as max-health healing', () => {
    expect(isMaxHealthBasedScaling(baseScaling(100))).toBe(false);
    expect(isMaxHealthBasedScaling(baseScaling(0.5, { stat: 'power' }))).toBe(false);
  });
});

/**
 * names the assertion to read here.
 */

const STANCE = 4;
const ev = (s: Scaling, vars: Record<string, number> = {}): number =>
  evaluateScaling(s, vars, STANCE);

describe('evaluateScaling', () => {
  it('returns the bare value (case 1)', () => {
    expect(ev({ value: 7, stat: undefined })).toBe(7);
  });

  it('multiplies by `stat`, defaulting a MISSING one to 1 (cases 2, 3)', () => {
    expect(ev({ value: 3, stat: 'power' }, { power: 100 })).toBe(300);
    expect(ev({ value: 3, stat: 'power' }, {})).toBe(3);
  });

  it('multiplies by `scaling`, defaulting a MISSING one to 0 (cases 4, 5)', () => {
    expect(ev({ value: 3, stat: undefined, scaling: 'stacks' }, { stacks: 5 })).toBe(15);
    expect(ev({ value: 3, stat: undefined, scaling: 'stacks' }, {})).toBe(0);
  });

  it('clamps `scaling` with scalingMax, by sign (cases 6, 7)', () => {
    const positive: Scaling = {
      value: 2,
      stat: undefined,
      scaling: 'stacks',
      scalingMax: { value: 3, stat: undefined },
    };
    expect(ev(positive, { stacks: 10 })).toBe(6);
    const negative: Scaling = {
      value: 2,
      stat: undefined,
      scaling: 'stacks',
      scalingMax: { value: -3, stat: undefined },
    };
    expect(ev(negative, { stacks: -10 })).toBe(-6);
  });

  it('applies itemEffectiveness for an isItem scaling (case 8)', () => {
    expect(ev({ value: 100, stat: undefined, isItem: true }, { itemEffectiveness: 50 })).toBe(150);
  });

  it('applies the scoped Charisma multiplier when requested', () => {
    expect(
      ev(
        { value: 100, stat: undefined, scalesWithCharisma: true },
        { charismaMultiplier: 1.3 },
      ),
    ).toBe(130);
  });

  it('scales inverse percentages away from their authored pivot', () => {
    expect(
      ev(
        {
          value: 96,
          stat: undefined,
          scalesWithCharisma: true,
          charismaScalingPivot: 100,
        },
        { charismaMultiplier: 1.25 },
      ),
    ).toBe(95);
  });

  it('applies customScaling as 1 + multiplier * variable (case 9)', () => {
    expect(
      ev(
        { value: 100, stat: undefined, customScaling: { scaling: 'Rot', multiplier: 0.1 } },
        { Rot: 3 },
      ),
    ).toBe(130);
  });

  it('normalises by magnitude (cases 10-13)', () => {
    expect(ev({ value: 10.7, stat: undefined })).toBe(10);
    expect(ev({ value: -10.7, stat: undefined })).toBe(-10);
    expect(ev({ value: 1.567, stat: undefined })).toBe(1.57);
    expect(ev({ value: 0.005123, stat: undefined })).toBe(0.0051);
  });

  it('clamps with max, by sign (cases 14, 15)', () => {
    expect(ev({ value: 50, stat: undefined, max: { value: 20, stat: undefined } })).toBe(20);
    expect(ev({ value: -50, stat: undefined, max: { value: -20, stat: undefined } })).toBe(-20);
  });

  it('applies the stance-length flags, flooring (cases 16, 17)', () => {
    expect(ev({ value: 10, stat: undefined, divideByStanceLength: true })).toBe(2);
    expect(ev({ value: 3, stat: undefined, multiplyByStanceLength: true })).toBe(12);
  });

  it('falls back to the FLAGGED spelling of a scaling name (case 18)', () => {
    // A buff whose name contains a space only resolves through flag().
    expect(
      ev({ value: 2, stat: undefined, scaling: 'Formation Part' }, { Formation_Part: 3 }),
    ).toBe(6);
  });
});
