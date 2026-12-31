import { describe, expect, it } from 'vitest';
import {
  adjustStartingStat,
  initialStartingStats,
  remainingStatPoints,
  startingStatCosts,
} from './newGamePointBuy';

describe('new-game point buy', () => {
  it('starts every stat at eight with the entire budget available', () => {
    expect(Object.values(initialStartingStats)).toEqual([8, 8, 8, 8, 8, 8]);
    expect(remainingStatPoints(initialStartingStats)).toBe(30);
    expect(adjustStartingStat(initialStartingStats, 'eyes', -1)).toBe(initialStartingStats);
  });

  it('raises the price by one for every successive level and refunds the full price', () => {
    for (let value = 9; value <= 15; value++) {
      expect(startingStatCosts[value] - startingStatCosts[value - 1]).toBe(value - 8);
    }
    const thirteen = { ...initialStartingStats, eyes: 13 };
    const fourteen = adjustStartingStat(thirteen, 'eyes', 1);
    expect(remainingStatPoints(thirteen)).toBe(15);
    expect(remainingStatPoints(fourteen)).toBe(9);
    expect(adjustStartingStat(fourteen, 'eyes', -1)).toEqual(thirteen);
    const fifteen = adjustStartingStat(fourteen, 'eyes', 1);
    expect(fifteen.eyes).toBe(15);
    expect(remainingStatPoints(fifteen)).toBe(2);
    expect(adjustStartingStat(fifteen, 'eyes', 1)).toBe(fifteen);
  });

  it('rejects an unaffordable increase and makes refunded points spendable again', () => {
    const spent = { ...initialStartingStats, eyes: 14, muscles: 11, flesh: 10 };
    expect(remainingStatPoints(spent)).toBe(0);
    expect(adjustStartingStat(spent, 'dantian', 1)).toBe(spent);
    const refunded = adjustStartingStat(spent, 'muscles', -1);
    const purchased = adjustStartingStat(refunded, 'dantian', 1);
    expect(purchased.dantian).toBe(9);
    expect(remainingStatPoints(purchased)).toBe(2);
    expect(adjustStartingStat(purchased, 'muscles', 1)).toBe(purchased);
    expect(spent.muscles).toBe(11);
  });
});
