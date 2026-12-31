import { describe, expect, it } from 'vitest';
import { applyProduction, calcPerfectionStacks, calcPerfectionStacksRange } from './craftingUtils';

describe('Production', () => {
  it('increases multi-item outputs and rounds down whole items', () => {
    expect(applyProduction(4, 25)).toBe(5);
    expect(applyProduction(4, 50)).toBe(6);
    expect(applyProduction(3, 25)).toBe(3);
  });

  it('only applies production to the current multi-item result', () => {
    expect(applyProduction(1, 100)).toBe(1);
    expect(calcPerfectionStacks(1, 7, 2, 100)).toBe(4);
    expect(calcPerfectionStacks(1, 7, 2, 0)).toBe(2);
  });

  it('applies to perfection quantities and unrecorded result previews', () => {
    expect(calcPerfectionStacks(4, 3, 1, 50)).toBe(Math.floor(calcPerfectionStacks(4, 3, 1) * 1.5));
    expect(calcPerfectionStacksRange(4, undefined, false, 100, 1, 25)).toEqual({ min: 5, max: 5 });
  });
});
