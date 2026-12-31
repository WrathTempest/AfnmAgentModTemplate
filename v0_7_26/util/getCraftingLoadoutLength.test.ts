import { describe, it, expect } from 'vitest';
import { getCraftingLoadoutLength } from './getCraftingLoadoutLength';
import { realms } from '../types';

describe('getCraftingLoadoutLength', () => {
  it('returns base length of 10 for mundane realm with no craftskill', () => {
    expect(getCraftingLoadoutLength('mundane', 0)).toBe(10);
  });

  it('adds realm index to base length', () => {
    // bodyForging is index 1, so 10 + 1 = 11
    expect(getCraftingLoadoutLength('bodyForging', 0)).toBe(11);
    // meridianOpening is index 2, so 10 + 2 = 12
    expect(getCraftingLoadoutLength('meridianOpening', 0)).toBe(12);
    // soulAscension is index 9, so 10 + 9 = 19
    expect(getCraftingLoadoutLength('soulAscension', 0)).toBe(19);
  });

  it('increases by 1 per 200 craftskill', () => {
    // floor(200/200) = 1
    expect(getCraftingLoadoutLength('mundane', 200)).toBe(11);
    // floor(400/200) = 2
    expect(getCraftingLoadoutLength('mundane', 400)).toBe(12);
    // floor(1000/200) = 5
    expect(getCraftingLoadoutLength('mundane', 1000)).toBe(15);
  });

  it('does not increase below 200 craftskill', () => {
    expect(getCraftingLoadoutLength('mundane', 199)).toBe(10);
  });

  it('combines realm index and craftskill bonus correctly', () => {
    // coreFormation index = 4, craftskill 600 -> floor(600/200) = 3
    // 10 + 4 + 3 = 17
    expect(getCraftingLoadoutLength('coreFormation', 600)).toBe(17);
  });

  it('covers all realms without error', () => {
    for (const realm of realms) {
      const result = getCraftingLoadoutLength(realm, 0);
      expect(result).toBeGreaterThanOrEqual(10);
    }
  });

  it('has a consistent ordering across realms', () => {
    // Higher realms should have higher base loadout length
    const mundane = getCraftingLoadoutLength('mundane', 0);
    const soulAscension = getCraftingLoadoutLength('soulAscension', 0);
    expect(soulAscension).toBeGreaterThan(mundane);
  });
});
