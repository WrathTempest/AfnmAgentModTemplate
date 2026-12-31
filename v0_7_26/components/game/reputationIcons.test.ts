import { calculateFilledIcons } from './reputationIcons';
import { describe, expect, it } from 'vitest';

describe('calculateFilledIcons', () => {
  it('fills every icon when the requirement is already met', () => {
    expect(calculateFilledIcons(6, 6)).toEqual([5, 0, 0]);
    expect(calculateFilledIcons(9, 6)).toEqual([5, 0, 0]);
  });

  it('fills every icon when there is no further requirement', () => {
    expect(calculateFilledIcons(0, 0)).toEqual([5, 0, 0]);
  });

  it('scales partial progress across five icons', () => {
    expect(calculateFilledIcons(0, 10)).toEqual([0, 0, 5]);
    expect(calculateFilledIcons(4, 10)).toEqual([2, 0, 3]);
    expect(calculateFilledIcons(5, 10)).toEqual([2, 0.5, 2]);
    expect(calculateFilledIcons(2, 10)).toEqual([1, 0, 4]);
  });

  it('rounds a nearly-full icon up instead of dropping it', () => {
    expect(calculateFilledIcons(3, 8)).toEqual([2, 0, 3]);
  });

  it('never produces a fractional or negative icon count', () => {
    for (const [approval, required] of [
      [Number.NaN, 10],
      [Number.POSITIVE_INFINITY, 10],
      [-5, 10],
      [3, Number.NaN],
    ] as const) {
      const [filled, partial, empty] = calculateFilledIcons(approval, required);
      expect(Number.isInteger(filled)).toBe(true);
      expect(filled).toBeGreaterThanOrEqual(0);
      expect(Number.isInteger(empty)).toBe(true);
      expect(empty).toBeGreaterThanOrEqual(0);
      expect(filled + (partial > 0 ? 1 : 0) + empty).toBe(5);
    }
  });
});
