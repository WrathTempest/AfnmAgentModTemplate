import { describe, it, expect } from 'vitest';
import { getReputationTierName } from './getReputationTierName';
import { reputationPerTier } from '../types/stat';
import { getMountSpeed } from './getMountSpeed';
import { getScaledStat } from './entityUtils';
import { removeItemsCombined } from './removeItemsCombined';
import { InventoryItemState } from '../types/reduxState';

// ---------------------------------------------------------------------------
// getReputationTierName
// ---------------------------------------------------------------------------

describe('getReputationTierName', () => {
  // reputationPerTier = 5
  it('returns neutral for 0 (below friendly threshold)', () => {
    expect(getReputationTierName(0)).toBe('neutral');
  });

  it('returns neutral for negative reputation', () => {
    expect(getReputationTierName(-10)).toBe('neutral');
  });

  it('returns neutral for one below friendly threshold', () => {
    expect(getReputationTierName(reputationPerTier - 1)).toBe('neutral');
  });

  it('returns friendly at the friendly threshold (5)', () => {
    expect(getReputationTierName(reputationPerTier)).toBe('friendly');
  });

  it('returns friendly just below respected threshold', () => {
    expect(getReputationTierName(reputationPerTier * 2 - 1)).toBe('friendly');
  });

  it('returns respected at the respected threshold (10)', () => {
    expect(getReputationTierName(reputationPerTier * 2)).toBe('respected');
  });

  it('returns honoured at the honoured threshold (15)', () => {
    expect(getReputationTierName(reputationPerTier * 3)).toBe('honoured');
  });

  it('returns revered at the revered threshold (20)', () => {
    expect(getReputationTierName(reputationPerTier * 4)).toBe('revered');
  });

  it('returns exalted at the exalted threshold (25)', () => {
    expect(getReputationTierName(reputationPerTier * 5)).toBe('exalted');
  });

  it('returns exalted for reputation well above the exalted threshold', () => {
    expect(getReputationTierName(100)).toBe('exalted');
  });
});

// ---------------------------------------------------------------------------
// getMountSpeed
// ---------------------------------------------------------------------------

describe('getMountSpeed', () => {
  it('mundane Early, mult=1: floors getScaledStat result', () => {
    const expected = Math.floor(getScaledStat('mundane', 'Early', 10) * 1);
    expect(getMountSpeed('mundane', 'Early', 1)).toBe(expected);
  });

  it('bodyForging Early, mult=1', () => {
    const expected = Math.floor(getScaledStat('bodyForging', 'Early', 10) * 1);
    expect(getMountSpeed('bodyForging', 'Early', 1)).toBe(expected);
  });

  it('bodyForging Late, mult=2: scales both by realm progress and multiplier', () => {
    const expected = Math.floor(getScaledStat('bodyForging', 'Late', 10) * 2);
    expect(getMountSpeed('bodyForging', 'Late', 2)).toBe(expected);
  });

  it('coreFormation Middle, mult=0.5: fractional mult', () => {
    const expected = Math.floor(getScaledStat('coreFormation', 'Middle', 10) * 0.5);
    expect(getMountSpeed('coreFormation', 'Middle', 0.5)).toBe(expected);
  });

  it('soulAscension Late, mult=1: max realm result', () => {
    const expected = Math.floor(getScaledStat('soulAscension', 'Late', 10) * 1);
    expect(getMountSpeed('soulAscension', 'Late', 1)).toBe(expected);
  });

  it('mult=0 always returns 0', () => {
    expect(getMountSpeed('worldShaping', 'Middle', 0)).toBe(0);
  });
});

// ---------------------------------------------------------------------------
// removeItemsCombined
// ---------------------------------------------------------------------------

type Inv = { items: InventoryItemState[]; storage: InventoryItemState[] };

const inv = (items: InventoryItemState[], storage: InventoryItemState[] = []): Inv => ({
  items,
  storage,
});

const slot = (name: string, stacks: number): InventoryItemState => ({ name, stacks });

describe('removeItemsCombined', () => {
  it('takes from inventory only when item exists only there', () => {
    const result = removeItemsCombined(inv([slot('Iron Ore', 5)]), { name: 'Iron Ore' }, 3);
    expect(result).toHaveLength(1);
    expect(result[0]).toMatchObject({ source: 'inventory', item: { name: 'Iron Ore', stacks: 3 } });
  });

  it('takes from storage only when item exists only there', () => {
    const result = removeItemsCombined(inv([], [slot('Iron Ore', 5)]), { name: 'Iron Ore' }, 4);
    expect(result).toHaveLength(1);
    expect(result[0]).toMatchObject({ source: 'storage', item: { name: 'Iron Ore', stacks: 4 } });
  });

  it('splits between inventory and storage when inventory cannot cover the full amount', () => {
    const result = removeItemsCombined(
      inv([slot('Iron Ore', 3)], [slot('Iron Ore', 5)]),
      { name: 'Iron Ore' },
      6,
    );
    expect(result).toHaveLength(2);
    expect(result[0]).toMatchObject({ source: 'inventory', item: { stacks: 3 } });
    expect(result[1]).toMatchObject({ source: 'storage', item: { stacks: 3 } });
  });

  it('prefers inventory before touching storage', () => {
    const result = removeItemsCombined(
      inv([slot('Iron Ore', 10)], [slot('Iron Ore', 5)]),
      { name: 'Iron Ore' },
      4,
    );
    expect(result).toHaveLength(1);
    expect(result[0]).toMatchObject({ source: 'inventory', item: { stacks: 4 } });
  });

  it('returns empty array when item is not in inventory or storage', () => {
    const result = removeItemsCombined(inv([slot('Gold Ore', 5)]), { name: 'Iron Ore' }, 3);
    expect(result).toHaveLength(0);
  });

  it('takes all available stacks when requested quantity exceeds total', () => {
    const result = removeItemsCombined(
      inv([slot('Iron Ore', 3)], [slot('Iron Ore', 2)]),
      { name: 'Iron Ore' },
      10,
    );
    expect(result).toHaveLength(2);
    expect(result[0]).toMatchObject({ source: 'inventory', item: { stacks: 3 } });
    expect(result[1]).toMatchObject({ source: 'storage', item: { stacks: 2 } });
  });

  it('takes exactly available amount from inventory when quantity equals stack count', () => {
    const result = removeItemsCombined(inv([slot('Iron Ore', 5)]), { name: 'Iron Ore' }, 5);
    expect(result).toHaveLength(1);
    expect(result[0]).toMatchObject({ source: 'inventory', item: { stacks: 5 } });
  });

  it('does not produce a removal entry with 0 stacks for a source', () => {
    // Request exactly what inventory holds — storage entry should be absent
    const result = removeItemsCombined(
      inv([slot('Iron Ore', 5)], [slot('Iron Ore', 3)]),
      { name: 'Iron Ore' },
      5,
    );
    expect(result.every((r) => r.item.stacks > 0)).toBe(true);
    expect(result).toHaveLength(1);
  });

  it('omits the harmony augment on removal entries when absent', () => {
    const result = removeItemsCombined(inv([slot('Iron Ore', 3)]), { name: 'Iron Ore' }, 2);
    expect(result[0].item.harmonyAugment).toBeUndefined();
  });

  it('returns empty array when requesting 0 quantity', () => {
    const result = removeItemsCombined(inv([slot('Iron Ore', 5)]), { name: 'Iron Ore' }, 0);
    expect(result).toHaveLength(0);
  });
});
