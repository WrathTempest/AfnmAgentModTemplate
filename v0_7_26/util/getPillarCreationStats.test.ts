/**
 * Tests for getPillarCreationStats (src/util/getPillarCreationStats.ts)
 *
 * Regression coverage for the Steady Hand Gem stacking bug (issue #7359):
 * when two pillar shards activate and both contribute a `craftingBuffs` entry
 * with the same `buff.name`, the resulting `craftingBuffs` array must surface
 * a single entry whose `buffStacks.value` equals the SUM of the per-shard
 * stacks (so the crafting entity renders one buff icon with the combined stack
 * count, instead of two icons collapsed by the name-keyed UI into a single
 * icon showing only one stack's value).
 *
 * The beam-grid mechanics are not what we are testing here, so `simulateGrid`
 * is mocked: the test only feeds `getPillarCreationStats` a `shards` payload
 * and a `simulateGrid` return value (an `activatedShards` list whose order
 * drives the iteration in `getPillarCreationStats`).
 */

import { describe, it, expect, vi } from 'vitest';
import type { PillarShardItem } from '../types';
import type { BreakthroughState } from '../types/breakthrough';
import type { Buff } from '../types/buff';
import type { CraftingBuff } from '../types/craftingBuff';

const mockSimulateGrid = vi.fn();

vi.mock('../screens/pillarGrid/simulateGrid', () => ({
  simulateGrid: (...args: unknown[]) => mockSimulateGrid(...args),
}));

// Import after the mock declarations.
import { getPillarCreationStats } from './getPillarCreationStats';

const makeGrid = (): string[] => {
  const out: string[] = [];
  for (let x = -3; x <= 3; x++) {
    for (let y = -3; y <= 3; y++) {
      out.push(`${x}-${y}`);
    }
  }
  return out;
};

const controlledHandBuff: CraftingBuff = {
  name: 'Controlled Hand',
  icon: 'controlled.png',
  canStack: true,
  stats: {
    control: {
      value: 0.3,
      stat: 'control',
      scaling: 'stacks',
    },
  },
  stacks: 1,
  effects: [],
  displayLocation: 'none',
};

const intensifiedHandBuff: CraftingBuff = {
  name: 'Intensified Hand',
  icon: 'intense.png',
  canStack: true,
  stats: {
    intensity: {
      value: 0.3,
      stat: 'intensity',
      scaling: 'stacks',
    },
  },
  stacks: 1,
  effects: [],
  displayLocation: 'none',
};

// Shards that simply tell the test which `craftingBuffs` entries to emit.
const craftingGemVariant0 = (buff: CraftingBuff): PillarShardItem => ({
  kind: 'pillar_shard',
  name: 'Steady Hand Gem',
  tooltip: 'test',
  inputs: { bottom: 1 },
  variants: [
    {
      title: 'Test',
      icon: 'test.png',
      craftingBuffs: [{ buff, buffStacks: { value: 1, stat: undefined } }],
    },
  ],
  stability: 0,
  maxInstances: 2,
  description: 'test',
  icon: 'test.png',
  stacks: 1,
  rarity: 'resplendent',
  realm: 'pillarCreation',
});

const vitalityThroughHealingBuff: Buff = {
  name: 'Vitality through Healing',
  icon: 'heal.png',
  canStack: true,
  stats: {
    healingBoost: {
      value: 15,
      stat: undefined,
      scaling: 'stacks',
    },
  },
  stacks: 1,
};

const combatGemVariant0 = (buff: Buff): PillarShardItem => ({
  kind: 'pillar_shard',
  name: 'Vitality Gem',
  tooltip: 'test',
  inputs: { bottom: 1 },
  variants: [
    {
      title: 'Healing Boost',
      icon: 'heal.png',
      combatBuffs: [{ buff, buffStacks: { value: 1, stat: undefined } }],
    },
  ],
  stability: 0,
  maxInstances: 2,
  description: 'test',
  icon: 'heal.png',
  stacks: 1,
  rarity: 'resplendent',
  realm: 'pillarCreation',
});

const makeBreakthrough = (
  shards: {
    shard: string;
    pos: { x: number; y: number; rotation: number };
    variantIndex?: number;
  }[],
): BreakthroughState => ({
  previous: {},
  pillarCreation: {
    grid: makeGrid(),
    shards,
    activatedShards: [],
  },
});

// itemMap is module-level and only resolved by name. Patch it via a mock so
// `getPillarCreationStats` resolves our test shards by their names.
const fixedItemMap: Record<string, PillarShardItem> = {
  'Steady Hand Gem (Control)': craftingGemVariant0(controlledHandBuff),
  'Steady Hand Gem (Intensity)': craftingGemVariant0(intensifiedHandBuff),
  'Vitality Gem (Healing Boost)': combatGemVariant0(vitalityThroughHealingBuff),
};

vi.mock('../data/items/items', () => ({
  itemMap: new Proxy(
    {},
    {
      get: (_target, name: string) => (fixedItemMap as Record<string, unknown>)[name],
    },
  ),
}));

describe('getPillarCreationStats, crafting buff aggregation (issue #7359)', () => {
  it('aggregates two pillar shards contributing the same crafting buff into a single entry with combined stacks', () => {
    // Two shards both activate and both contribute the "Controlled Hand" buff
    // (one stack each). The fix should fold them into a single craftingBuffs
    // entry with buffStacks.value = 2.
    mockSimulateGrid.mockReturnValue({
      beams: [],
      activatedShards: [
        { shardId: 'Steady Hand Gem (Control)', position: '0-0', variantIndex: 0 },
        { shardId: 'Steady Hand Gem (Control)', position: '0-1', variantIndex: 0 },
      ],
    });

    const bt = makeBreakthrough([
      { shard: 'Steady Hand Gem (Control)', pos: { x: 0, y: 0, rotation: 0 }, variantIndex: 0 },
      { shard: 'Steady Hand Gem (Control)', pos: { x: 0, y: 1, rotation: 0 }, variantIndex: 0 },
    ]);

    const stats = getPillarCreationStats(bt);

    expect(stats.craftingBuffs).toHaveLength(1);
    expect(stats.craftingBuffs[0].buff.name).toBe('Controlled Hand');
    expect(stats.craftingBuffs[0].buffStacks.value).toBe(2);
  });

  it('keeps two distinct crafting buffs as separate entries (sanity check)', () => {
    // One shard contributing Controlled Hand and another contributing Intensified
    // Hand should remain as two separate entries (their names differ).
    mockSimulateGrid.mockReturnValue({
      beams: [],
      activatedShards: [
        { shardId: 'Steady Hand Gem (Control)', position: '0-0', variantIndex: 0 },
        { shardId: 'Steady Hand Gem (Intensity)', position: '0-1', variantIndex: 0 },
      ],
    });

    const bt = makeBreakthrough([
      { shard: 'Steady Hand Gem (Control)', pos: { x: 0, y: 0, rotation: 0 }, variantIndex: 0 },
      { shard: 'Steady Hand Gem (Intensity)', pos: { x: 0, y: 1, rotation: 0 }, variantIndex: 0 },
    ]);

    const stats = getPillarCreationStats(bt);

    expect(stats.craftingBuffs).toHaveLength(2);
    const byName = new Map(stats.craftingBuffs.map((b) => [b.buff.name, b]));
    expect(byName.get('Controlled Hand')?.buffStacks.value).toBe(1);
    expect(byName.get('Intensified Hand')?.buffStacks.value).toBe(1);
  });
});

describe('getPillarCreationStats, combat buff aggregation (issue #9546)', () => {
  it('aggregates two pillar shards contributing the same combat buff into a single entry with combined stacks', () => {
    mockSimulateGrid.mockReturnValue({
      beams: [],
      activatedShards: [
        { shardId: 'Vitality Gem (Healing Boost)', position: '0-0', variantIndex: 0 },
        { shardId: 'Vitality Gem (Healing Boost)', position: '0-1', variantIndex: 0 },
      ],
    });

    const bt = makeBreakthrough([
      {
        shard: 'Vitality Gem (Healing Boost)',
        pos: { x: 0, y: 0, rotation: 0 },
        variantIndex: 0,
      },
      {
        shard: 'Vitality Gem (Healing Boost)',
        pos: { x: 0, y: 1, rotation: 0 },
        variantIndex: 0,
      },
    ]);

    const stats = getPillarCreationStats(bt);

    expect(stats.combatBuffs).toHaveLength(1);
    expect(stats.combatBuffs[0].buff.name).toBe('Vitality through Healing');
    expect(stats.combatBuffs[0].buffStacks.value).toBe(2);
  });
});
