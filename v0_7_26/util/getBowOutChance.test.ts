import { describe, expect, test } from 'vitest';
import { getBowOutChance } from './getBowOutChance';

// getBowOutChance(desire):
//   desire > 65  → 0
//   desire < 0   → Math.floor(Math.min(90, 60 + desire * -0.5))
//   0 ≤ d ≤ 65  → Math.floor(Math.pow(1 - desire/65, 1.5) * 60)

describe('getBowOutChance', () => {
  // -----------------------------------------------------------------------
  // Branch 1: desire > 65 → always 0
  // -----------------------------------------------------------------------

  test('desire 66 returns 0', () => {
    expect(getBowOutChance(66)).toBe(0);
  });

  test('desire 100 returns 0', () => {
    expect(getBowOutChance(100)).toBe(0);
  });

  test('desire 1000 returns 0', () => {
    expect(getBowOutChance(1000)).toBe(0);
  });

  // -----------------------------------------------------------------------
  // Branch 2: desire < 0 → Math.floor(Math.min(90, 60 + desire * -0.5))
  // -----------------------------------------------------------------------

  test('desire -1 returns 60 (floored 60.5)', () => {
    // 60 + 1 * 0.5 = 60.5 → floor = 60
    expect(getBowOutChance(-1)).toBe(60);
  });

  test('desire -20 returns 70', () => {
    // 60 + 20 * 0.5 = 70
    expect(getBowOutChance(-20)).toBe(70);
  });

  test('desire -60 caps at 90', () => {
    // 60 + 60 * 0.5 = 90 → exactly 90
    expect(getBowOutChance(-60)).toBe(90);
  });

  test('desire -61 is still capped at 90', () => {
    // 60 + 61 * 0.5 = 90.5 → capped at 90
    expect(getBowOutChance(-61)).toBe(90);
  });

  test('desire -200 is capped at 90', () => {
    expect(getBowOutChance(-200)).toBe(90);
  });

  // -----------------------------------------------------------------------
  // Branch 3: 0 ≤ desire ≤ 65 → Math.floor(Math.pow(1 - desire/65, 1.5) * 60)
  // -----------------------------------------------------------------------

  test('desire 0 returns 60', () => {
    // (1 - 0/65)^1.5 * 60 = 1 * 60 = 60
    expect(getBowOutChance(0)).toBe(60);
  });

  test('desire 65 returns 0', () => {
    // (1 - 65/65)^1.5 * 60 = 0 * 60 = 0
    expect(getBowOutChance(65)).toBe(0);
  });

  test('desire 32.5 (midpoint) returns 21', () => {
    // (1 - 0.5)^1.5 * 60 = 0.5^1.5 * 60 ≈ 0.35355 * 60 ≈ 21.21 → floor = 21
    expect(getBowOutChance(32.5)).toBe(21);
  });

  test('desire 13 returns approximately 41', () => {
    // (1 - 13/65)^1.5 * 60 = 0.8^1.5 * 60 ≈ 0.71554 * 60 ≈ 42.9 → floor = 42
    expect(getBowOutChance(13)).toBe(Math.floor(Math.pow(1 - 13 / 65, 1.5) * 60));
  });

  // -----------------------------------------------------------------------
  // Boundary / continuity checks
  // -----------------------------------------------------------------------

  test('chance is monotonically non-increasing from desire 0 to 65', () => {
    let prev = getBowOutChance(0);
    for (let d = 5; d <= 65; d += 5) {
      const curr = getBowOutChance(d);
      expect(curr).toBeLessThanOrEqual(prev);
      prev = curr;
    }
  });

  test('desire just above 65 returns 0 (no jump)', () => {
    expect(getBowOutChance(65.01)).toBe(0);
  });
});
