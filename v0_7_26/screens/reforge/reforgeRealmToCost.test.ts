/**
 * Tests for upgradeRealmToCost and potentialRealmToCost.
 *
 * Both functions use seeded Prando, so their output is deterministic for a given
 * item name + augment quality combination. Tests verify the structure of the returned
 * cost arrays (counts and stacks) as well as determinism across calls.
 */
import { describe, it, expect } from 'vitest';
import { upgradeRealmToCost } from './upgradeRealmToCost';
import { potentialRealmToCost } from './potentialRealmToCost';
import { ItemDesc } from '../../types';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const item = (name: string, quality?: number): ItemDesc => ({
  name,
  stacks: 1,
  harmonyAugment: quality !== undefined ? { type: 'forge', quality } : undefined,
});

// ---------------------------------------------------------------------------
// upgradeRealmToCost
// ---------------------------------------------------------------------------

describe('upgradeRealmToCost', () => {
  const testItem = item('Iron Armour');

  it('mundane → 4 items with correct stacks (6 herb, 5 ore, 8 beast, 1 spirit core)', () => {
    const costs = upgradeRealmToCost(testItem, 'mundane');
    expect(costs).toHaveLength(4);
    const stacks = costs.map((c) => c.stacks);
    expect(stacks).toEqual([6, 5, 8, 1]);
  });

  it('bodyForging → 4 items with correct stacks', () => {
    const costs = upgradeRealmToCost(testItem, 'bodyForging');
    expect(costs).toHaveLength(4);
    const stacks = costs.map((c) => c.stacks);
    expect(stacks).toEqual([6, 5, 8, 1]);
  });

  it('meridianOpening → 4 items', () => {
    const costs = upgradeRealmToCost(testItem, 'meridianOpening');
    expect(costs).toHaveLength(4);
  });

  it('qiCondensation → 4 items', () => {
    const costs = upgradeRealmToCost(testItem, 'qiCondensation');
    expect(costs).toHaveLength(4);
  });

  it('coreFormation → 4 items including upgradeJadeV', () => {
    const costs = upgradeRealmToCost(testItem, 'coreFormation');
    expect(costs).toHaveLength(4);
    const names = costs.map((c) => c.name);
    expect(names).toContain('Sparkling Celestial Jade (V)');
  });

  it('pillarCreation → 4 items including upgradeJadeVI', () => {
    const costs = upgradeRealmToCost(testItem, 'pillarCreation');
    expect(costs).toHaveLength(4);
    const names = costs.map((c) => c.name);
    expect(names).toContain('Divine Heavenly Jade (VI)');
  });

  it('worldShaping → empty array', () => {
    expect(upgradeRealmToCost(testItem, 'worldShaping')).toEqual([]);
  });

  it('innerGenesis → empty array', () => {
    expect(upgradeRealmToCost(testItem, 'innerGenesis')).toEqual([]);
  });

  it('soulAscension → empty array', () => {
    expect(upgradeRealmToCost(testItem, 'soulAscension')).toEqual([]);
  });

  it('output is deterministic for the same item', () => {
    const a = upgradeRealmToCost(testItem, 'bodyForging');
    const b = upgradeRealmToCost(testItem, 'bodyForging');
    expect(a.map((c) => c.name)).toEqual(b.map((c) => c.name));
  });

  it('different item names produce potentially different material choices', () => {
    // Both are valid outputs — we just verify they don't throw and have correct length.
    const a = upgradeRealmToCost(item('Silk Robe'), 'bodyForging');
    const b = upgradeRealmToCost(item('Stone Gauntlet'), 'bodyForging');
    expect(a).toHaveLength(4);
    expect(b).toHaveLength(4);
  });

  it('augment quality affects the seed and may change material selection', () => {
    // Same name, different augment quality → different Prando seed → potentially different materials
    const tier0 = upgradeRealmToCost(item('Iron Armour', 0), 'bodyForging');
    const tier2 = upgradeRealmToCost(item('Iron Armour', 2), 'bodyForging');
    expect(tier0).toHaveLength(4);
    expect(tier2).toHaveLength(4);
    // The 4th item (spirit core) is always the realm-specific core for bodyForging (tier I)
    expect(tier0[3].name).toBe('Spirit Core (I)');
    expect(tier2[3].name).toBe('Spirit Core (I)');
  });

  it('mundane last item is always Spirit Core (I) (bodyForging tier)', () => {
    const costs = upgradeRealmToCost(testItem, 'mundane');
    expect(costs[3].name).toBe('Spirit Core (I)');
    expect(costs[3].stacks).toBe(1);
  });

  it('meridianOpening last item is always Spirit Core (II)', () => {
    const costs = upgradeRealmToCost(testItem, 'meridianOpening');
    expect(costs[3].name).toBe('Spirit Core (II)');
    expect(costs[3].stacks).toBe(1);
  });
});

// ---------------------------------------------------------------------------
// potentialRealmToCost
// ---------------------------------------------------------------------------

describe('potentialRealmToCost', () => {
  const testItem = item('Iron Armour');

  it('mundane → empty array (no potential upgrade available)', () => {
    expect(potentialRealmToCost(testItem, 'mundane')).toEqual([]);
  });

  it('bodyForging → 4 items with correct stacks (15 herb, 10 ore, 20 beast, 1 spirit core)', () => {
    const costs = potentialRealmToCost(testItem, 'bodyForging');
    expect(costs).toHaveLength(4);
    const stacks = costs.map((c) => c.stacks);
    expect(stacks).toEqual([15, 10, 20, 1]);
  });

  it('meridianOpening → 4 items', () => {
    const costs = potentialRealmToCost(testItem, 'meridianOpening');
    expect(costs).toHaveLength(4);
    const stacks = costs.map((c) => c.stacks);
    expect(stacks).toEqual([15, 10, 20, 1]);
  });

  it('qiCondensation → 4 items', () => {
    const costs = potentialRealmToCost(testItem, 'qiCondensation');
    expect(costs).toHaveLength(4);
  });

  it('coreFormation → 4 items', () => {
    const costs = potentialRealmToCost(testItem, 'coreFormation');
    expect(costs).toHaveLength(4);
  });

  it('pillarCreation → 5 items (includes upgradeJadeV as 5th)', () => {
    const costs = potentialRealmToCost(testItem, 'pillarCreation');
    expect(costs).toHaveLength(5);
    const names = costs.map((c) => c.name);
    expect(names).toContain('Sparkling Celestial Jade (V)');
    // Jade is last and always 1 stack
    expect(costs[4].name).toBe('Sparkling Celestial Jade (V)');
    expect(costs[4].stacks).toBe(1);
  });

  it('worldShaping → empty array', () => {
    expect(potentialRealmToCost(testItem, 'worldShaping')).toEqual([]);
  });

  it('innerGenesis → empty array', () => {
    expect(potentialRealmToCost(testItem, 'innerGenesis')).toEqual([]);
  });

  it('soulAscension → empty array', () => {
    expect(potentialRealmToCost(testItem, 'soulAscension')).toEqual([]);
  });

  it('output is deterministic for the same item', () => {
    const a = potentialRealmToCost(testItem, 'bodyForging');
    const b = potentialRealmToCost(testItem, 'bodyForging');
    expect(a.map((c) => c.name)).toEqual(b.map((c) => c.name));
    expect(a.map((c) => c.stacks)).toEqual(b.map((c) => c.stacks));
  });

  it('bodyForging last item is always Spirit Core (I)', () => {
    const costs = potentialRealmToCost(testItem, 'bodyForging');
    expect(costs[3].name).toBe('Spirit Core (I)');
    expect(costs[3].stacks).toBe(1);
  });

  it('qiCondensation last item is always Spirit Core (III)', () => {
    const costs = potentialRealmToCost(testItem, 'qiCondensation');
    expect(costs[3].name).toBe('Spirit Core (III)');
  });

  it('different items produce deterministic but potentially distinct costs', () => {
    const a = potentialRealmToCost(item('Silk Robe'), 'qiCondensation');
    const b = potentialRealmToCost(item('Stone Gauntlet'), 'qiCondensation');
    expect(a).toHaveLength(4);
    expect(b).toHaveLength(4);
  });
});
