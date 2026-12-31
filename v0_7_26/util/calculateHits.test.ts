import { describe, expect, test } from 'vitest';
import { calculateHits } from './calculateHits';
import type { Scaling } from '../types/stat';

const hitsScaling = (
  value: number,
  scalingKey: string,
  overrides: Partial<Scaling> = {},
): Scaling => ({
  value,
  stat: undefined,
  scaling: scalingKey,
  ...overrides,
});

const regularScaling = (value: number, overrides: Partial<Scaling> = {}): Scaling => ({
  value,
  stat: undefined,
  ...overrides,
});

describe('calculateHits - falls back to evaluateScaling (non-hits path)', () => {
  test('value >= 1 uses evaluateScaling with ceil', () => {
    // value=3, no stat/scaling → ceil(3) = 3
    expect(calculateHits(regularScaling(3), {}, 1)).toBe(3);
  });

  test('value == 0 uses evaluateScaling with ceil', () => {
    expect(calculateHits(regularScaling(0), {}, 1)).toBe(0);
  });

  test('value < 0 uses evaluateScaling with ceil', () => {
    // value=-5 → ceil(-5) = -5
    expect(calculateHits(regularScaling(-5), {}, 1)).toBe(-5);
  });

  test('fractional value with no scaling key uses evaluateScaling', () => {
    // value=0.5, scaling=undefined → condition fails, falls to evaluateScaling
    // evaluateScaling: output=0.5, scaling=undefined → 0.5, ceil(0.5)=1
    expect(calculateHits(regularScaling(0.5), {}, 1)).toBe(1);
  });
});

describe('calculateHits - linear hits path (0 < value < 1, no increment)', () => {
  // base = floor(1 / value), hits = floor(stacks / base)

  test('value=0.5 (base=2), no stacks → 0 hits', () => {
    expect(calculateHits(hitsScaling(0.5, 'stacks'), {}, 1)).toBe(0);
  });

  test('value=0.5 (base=2), stacks=1 → 0 hits (not enough)', () => {
    expect(calculateHits(hitsScaling(0.5, 'stacks'), { stacks: 1 }, 1)).toBe(0);
  });

  test('value=0.5 (base=2), stacks=2 → 1 hit', () => {
    expect(calculateHits(hitsScaling(0.5, 'stacks'), { stacks: 2 }, 1)).toBe(1);
  });

  test('value=0.5 (base=2), stacks=5 → 2 hits', () => {
    expect(calculateHits(hitsScaling(0.5, 'stacks'), { stacks: 5 }, 1)).toBe(2);
  });

  test('value=0.1 (base=10), stacks=10 → 1 hit', () => {
    expect(calculateHits(hitsScaling(0.1, 'stacks'), { stacks: 10 }, 1)).toBe(1);
  });

  test('value=0.1 (base=10), stacks=25 → 2 hits', () => {
    expect(calculateHits(hitsScaling(0.1, 'stacks'), { stacks: 25 }, 1)).toBe(2);
  });

  test('missing scaling variable defaults to 0 stacks → 0 hits', () => {
    expect(calculateHits(hitsScaling(0.5, 'stacks'), {}, 1)).toBe(0);
  });
});

describe('calculateHits - quadratic hits path (increment > 0)', () => {
  // value=0.5 → base=2, increment=1
  // Cost for N hits: N*base + increment*(N*(N-1)/2)
  // 1 hit: 2,  2 hits: 5,  3 hits: 9

  test('stacks=0 → 0 hits', () => {
    expect(calculateHits(hitsScaling(0.5, 'stacks', { increment: 1 }), { stacks: 0 }, 1)).toBe(0);
  });

  test('stacks=2 → 1 hit (exact cost)', () => {
    expect(calculateHits(hitsScaling(0.5, 'stacks', { increment: 1 }), { stacks: 2 }, 1)).toBe(1);
  });

  test('stacks=4 → 1 hit (not enough for 2nd)', () => {
    // 2 hits cost 5, only 4 available
    expect(calculateHits(hitsScaling(0.5, 'stacks', { increment: 1 }), { stacks: 4 }, 1)).toBe(1);
  });

  test('stacks=5 → 2 hits (exact cost)', () => {
    expect(calculateHits(hitsScaling(0.5, 'stacks', { increment: 1 }), { stacks: 5 }, 1)).toBe(2);
  });

  test('stacks=9 → 3 hits (exact cost)', () => {
    expect(calculateHits(hitsScaling(0.5, 'stacks', { increment: 1 }), { stacks: 9 }, 1)).toBe(3);
  });

  test('stacks=8 → 2 hits (one short of 3rd)', () => {
    expect(calculateHits(hitsScaling(0.5, 'stacks', { increment: 1 }), { stacks: 8 }, 1)).toBe(2);
  });
});

describe('calculateHits - additiveEqn', () => {
  test('additiveEqn adds bonus hits on top of linear', () => {
    // value=0.5, stacks=2 → 1 hit, additiveEqn='bonus' with bonus=2 → 3 hits
    expect(
      calculateHits(
        hitsScaling(0.5, 'stacks', { additiveEqn: 'bonus' }),
        { stacks: 2, bonus: 2 },
        1,
      ),
    ).toBe(3);
  });

  test('additiveEqn adds bonus hits on top of zero hits', () => {
    expect(
      calculateHits(
        hitsScaling(0.5, 'stacks', { additiveEqn: 'bonus' }),
        { stacks: 0, bonus: 3 },
        1,
      ),
    ).toBe(3);
  });
});

describe('calculateHits - max cap', () => {
  test('max cap limits hits', () => {
    // value=0.5, stacks=20 → 10 hits, max=3 → capped at 3
    const scaling = hitsScaling(0.5, 'stacks', {
      max: { value: 3, stat: undefined },
    });
    expect(calculateHits(scaling, { stacks: 20 }, 1)).toBe(3);
  });

  test('max cap does not limit when hits are below it', () => {
    const scaling = hitsScaling(0.5, 'stacks', {
      max: { value: 5, stat: undefined },
    });
    expect(calculateHits(scaling, { stacks: 4 }, 1)).toBe(2);
  });
});

/**
 * The DISCRIMINATOR between the two branches.
 *
 * The suites above exercise each branch once it has been chosen. These pin which
 * branch is chosen, on inputs where the two disagree: getting it wrong inverts
 * the answer (four hits per stack instead of one hit per four stacks) rather than
 * shifting it, so it is not something a tolerance would catch.
 */
describe('calculateHits: which branch', () => {
  test('a fractional value WITH a scaling key is a threshold (case 1)', () => {
    // Threshold: one hit per floor(1 / 0.25) = 4 stacks, so 9 stacks buys 2.
    // Ordinary: ceil(0.25 * 9) = 3. Same input, different answer.
    expect(calculateHits(hitsScaling(0.25, 'stacks'), { stacks: 9 }, 1)).toBe(2);
  });

  test('a `stat` sends the SAME input down the ordinary branch (case 2)', () => {
    // Every one of the four conditions has to hold. With a stat present this is
    // ceil(0.25 * power(1) * 9) = 3, the answer the threshold branch would not give.
    expect(
      calculateHits({ value: 0.25, stat: 'power', scaling: 'stacks' }, { stacks: 9, power: 1 }, 1),
    ).toBe(3);
  });

  test('a value of 1 or more is ordinary even with a scaling key (case 3)', () => {
    expect(calculateHits(hitsScaling(2, 'stacks'), { stacks: 9 }, 1)).toBe(18);
  });

  test('CEILS on the ordinary branch, so a part hit still lands (case 4)', () => {
    // evaluateScaling alone would floor this to 1; calculateHits passes Math.ceil
    // as its preMaxTransform so a fractional hit rounds up rather than vanishing.
    expect(calculateHits(regularScaling(1.2), {}, 1)).toBe(2);
  });
});
