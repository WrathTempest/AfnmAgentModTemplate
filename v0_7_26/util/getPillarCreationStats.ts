import { BreakthroughState } from '../types/breakthrough';
import { PhysicalStatistic, SocialStatistic, Scaling } from '../types/stat';
import { PillarShardItem } from '../types/item';
import { Buff } from '../types/buff';
import { CraftingBuff } from '../types/craftingBuff';
import { itemMap } from '../data/items/items';
import { simulateGrid } from '../screens/pillarGrid/simulateGrid';

export interface PillarCreationStats {
  stats: Record<PhysicalStatistic, number>;
  socialStats: Partial<Record<SocialStatistic, number>>;
  combatBuffs: { buff: Buff; buffStacks: Scaling }[];
  craftingBuffs: { buff: CraftingBuff; buffStacks: Scaling }[];
  dropletRegen: number;
  maxDroplets: number;
  stability: number;
  positiveStability: number;
  negativeStability: number;
}

export const getPillarCreationStats = (breakthrough: BreakthroughState): PillarCreationStats => {
  const defaultStats: PillarCreationStats = {
    stats: {
      eyes: 0,
      meridians: 0,
      dantian: 0,
      muscles: 0,
      digestion: 0,
      flesh: 0,
    },
    socialStats: {},
    combatBuffs: [],
    craftingBuffs: [],
    dropletRegen: 0,
    maxDroplets: 0,
    stability: 0,
    positiveStability: 0,
    negativeStability: 0,
  };

  if (!breakthrough.pillarCreation) {
    return defaultStats;
  }

  const { grid, shards } = breakthrough.pillarCreation;

  if (!grid || !shards) {
    return defaultStats;
  }

  // Convert shard names to actual PillarShardItem objects
  const gridShards = shards
    .map((shardData) => {
      const shard = itemMap[shardData.shard] as PillarShardItem;
      if (shard?.kind !== 'pillar_shard') {
        return undefined;
      }
      return {
        shard,
        pos: shardData.pos,
        variantIndex: shardData.variantIndex,
      };
    })
    .filter((e) => e !== undefined);

  // Run the simulation to get activated shards
  const simulation = simulateGrid(grid, gridShards);

  // Calculate stats from activated shards
  const result = { ...defaultStats };

  for (const activated of simulation.activatedShards) {
    const shard = itemMap[activated.shardId] as PillarShardItem;
    if (!shard || shard.kind !== 'pillar_shard') {
      continue;
    }

    // Get the variant
    const variant = shard.variants?.[activated.variantIndex ?? 0];

    if (variant) {
      // Add physical stats
      if (variant.physicalStats) {
        for (const stat in variant.physicalStats) {
          result.stats[stat] += variant.physicalStats[stat] ?? 0;
        }
      }

      // Add social stats
      if (variant.socialStats) {
        for (const stat in variant.socialStats) {
          result.socialStats[stat] =
            (result.socialStats[stat] ?? 0) + (variant.socialStats[stat] ?? 0);
        }
      }

      // Add droplet regen
      if (variant.dropletRegen) {
        result.dropletRegen += variant.dropletRegen;
      }

      // Add max droplets
      if (variant.maxDroplets) {
        result.maxDroplets += variant.maxDroplets;
      }

      // Add combat buffs. Same aggregation as `craftingBuffs` (issue #9546).
      if (variant.combatBuffs) {
        for (const entry of variant.combatBuffs) {
          const existing = result.combatBuffs.find((e) => e.buff.name === entry.buff.name);
          if (existing) {
            existing.buffStacks = {
              ...existing.buffStacks,
              value: (existing.buffStacks.value ?? 0) + (entry.buffStacks.value ?? 0),
            };
          } else {
            result.combatBuffs.push({
              buff: entry.buff,
              buffStacks: { ...entry.buffStacks },
            });
          }
        }
      }

      // Add crafting buffs. Multiple shards can contribute a crafting buff with
      // the same `buff.name` (e.g. two `Steady Hand Gem`s for `Qi Control`),
      // and the crafting UI keys active buffs by name. Push raw entries would
      // leave two same-named entries that collapse to a single icon showing
      // only one stack; merge them instead so the final `craftingBuffs` array
      // has one entry per unique `buff.name` with `buffStacks.value` summed.
      if (variant.craftingBuffs) {
        for (const entry of variant.craftingBuffs) {
          const existing = result.craftingBuffs.find((e) => e.buff.name === entry.buff.name);
          if (existing) {
            existing.buffStacks = {
              ...existing.buffStacks,
              value: (existing.buffStacks.value ?? 0) + (entry.buffStacks.value ?? 0),
            };
          } else {
            result.craftingBuffs.push({
              buff: entry.buff,
              buffStacks: { ...entry.buffStacks },
            });
          }
        }
      }
    }

    // Add stability from the shard itself
    if (shard.stability) {
      result.stability += shard.stability;
      if (shard.stability > 0) {
        result.positiveStability += shard.stability;
      } else {
        result.negativeStability += shard.stability;
      }
    }
  }

  return result;
};
