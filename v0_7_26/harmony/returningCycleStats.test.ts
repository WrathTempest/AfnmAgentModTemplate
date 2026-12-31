import { describe, expect, it } from 'vitest';
import type { ClothingItem } from '../types/item';
import {
  applyHarmonyAugment,
  getHarmonyPerTierStats,
  getHarmonyStatThreshold,
} from '../util/harmonyAugment';
import { harmonyStatTables } from './statTables';

describe('Returning Cycle harmony stats', () => {
  it('grants max droplets once per four clothing quality', () => {
    const stats = harmonyStatTables.returningCycle.clothing;
    expect(stats).toBeDefined();
    if (!stats) {
      throw new Error('Returning Cycle clothing stats are required');
    }

    expect(stats.threshold).toBe(4);
    expect(stats(3, 'qiCondensation')).toEqual({ maxDroplets: 0 });
    expect(stats(4, 'qiCondensation')).toEqual({ maxDroplets: 1 });
    expect(stats(11, 'qiCondensation')).toEqual({ maxDroplets: 2 });
  });

  it('grants one regenerated droplet per eight talisman quality', () => {
    const stats = harmonyStatTables.returningCycle.talisman;
    expect(stats).toBeDefined();
    if (!stats) {
      throw new Error('Returning Cycle talisman stats are required');
    }

    expect(stats.threshold).toBe(8);
    expect(stats(7, 'qiCondensation')).toEqual({ dropletRegen: 0 });
    expect(stats(8, 'qiCondensation')).toEqual({ dropletRegen: 1 });
    expect(stats(16, 'qiCondensation')).toEqual({ dropletRegen: 2 });
  });

  it('keeps Droplet Boost on the normal per-quality cadence', () => {
    expect(getHarmonyStatThreshold('artefact', 'returningCycle')).toBe(1);
    expect(getHarmonyPerTierStats('artefact', 'returningCycle', 'qiCondensation')).toEqual({
      dropletBoost: 2,
    });
  });

  it('exposes one full threshold grant to harmony previews', () => {
    expect(getHarmonyStatThreshold('talisman', 'returningCycle')).toBe(8);
    expect(getHarmonyPerTierStats('talisman', 'returningCycle', 'qiCondensation')).toEqual({
      dropletRegen: 1,
    });
  });

  it('uses droplet rewards for mounts and cauldrons too', () => {
    expect(getHarmonyStatThreshold('mount', 'returningCycle')).toBe(8);
    expect(getHarmonyPerTierStats('mount', 'returningCycle', 'qiCondensation')).toEqual({
      dropletRegen: 1,
    });
    expect(getHarmonyStatThreshold('cauldron', 'returningCycle')).toBe(8);
    expect(getHarmonyPerTierStats('cauldron', 'returningCycle', 'qiCondensation')).toEqual({
      dropletRegen: 1,
    });
  });

  it('attaches thresholded capacity to the finished item root', () => {
    const clothing: ClothingItem = {
      kind: 'clothing',
      name: 'Test Returning Cycle Robe',
      description: 'Test robe.',
      icon: '',
      stacks: 1,
      rarity: 'mundane',
      realm: 'qiCondensation',
      charisma: 0,
      stats: {},
      harmonyAugment: { type: 'returningCycle', quality: 8 },
    };

    applyHarmonyAugment(clothing);

    expect(clothing.maxDroplets).toBe(2);
  });
});
