import { cloneDeep } from 'lodash';
import { Breakthrough, RequirementArgs } from '../types/breakthrough';
import {
  physicalStatistics,
  socialStatistics,
  type PhysicalStatistic,
  type SocialStatistic,
  type CombatStatistic,
  type CraftingStatistic,
  type Scaling,
} from '../types/stat';

const addNumericStats = <K extends string>(
  base: Partial<Record<K, number>>,
  extra: Partial<Record<K, number>>,
  keys: readonly K[],
): Partial<Record<K, number>> => {
  const result: Partial<Record<K, number>> = { ...base };
  for (const key of keys) {
    const extraVal = extra[key];
    if (extraVal !== undefined) {
      result[key] = (result[key] ?? 0) + extraVal;
    }
  }
  return result;
};

const mergeScalingStats = <K extends string>(
  base: Partial<Record<K, Scaling>> | undefined,
  extra: Partial<Record<K, Scaling>> | undefined,
): Partial<Record<K, Scaling>> | undefined => {
  if (!base && !extra) {
    return undefined;
  }
  return { ...base, ...extra };
};

const concatArrays = <T>(base: T[] | undefined, extra: T[] | undefined): T[] | undefined => {
  if (!base && !extra) {
    return undefined;
  }
  return [...(base ?? []), ...(extra ?? [])];
};

const addOptionalNumber = (
  base: number | undefined,
  extra: number | undefined,
): number | undefined => {
  if (base === undefined && extra === undefined) {
    return undefined;
  }
  return (base ?? 0) + (extra ?? 0);
};

/**
 * Resolve a breakthrough's `dynamicStats` (if present) and COMBINE the computed
 * result with the breakthrough's statically declared base stats, returning a new
 * Breakthrough. Numeric stats are summed, Scaling maps are merged, and
 * buff/item/effect arrays are concatenated. Breakthroughs without `dynamicStats`
 * are returned unchanged.
 *
 * Because base and dynamic stats now combine instead of overriding, any stat a
 * breakthrough's `dynamicStats` produces must NOT also be declared on its base
 * stats, or the effect would double. Static stats belong on the base fields;
 * only runtime-computed values belong in `dynamicStats`.
 */
export const applyBreakthroughDynamicStats = (
  base: Breakthrough,
  args: RequirementArgs,
): Breakthrough => {
  if (!base.dynamicStats) {
    return base;
  }

  const extra = base.dynamicStats(args);
  const result = cloneDeep(base);

  result.physicalStats = addNumericStats<PhysicalStatistic>(
    base.physicalStats,
    extra.physicalStats,
    physicalStatistics,
  );
  result.socialStats = addNumericStats<SocialStatistic>(
    base.socialStats,
    extra.socialStats,
    socialStatistics,
  );
  result.combatStats = mergeScalingStats<CombatStatistic>(base.combatStats, extra.combatStats);
  result.craftingStats = mergeScalingStats<CraftingStatistic>(
    base.craftingStats,
    extra.craftingStats,
  );
  result.combatBuffs = concatArrays(base.combatBuffs, extra.combatBuffs);
  result.craftingBuffs = concatArrays(base.craftingBuffs, extra.craftingBuffs);
  result.items = concatArrays(base.items, extra.items);
  result.extraEffects = concatArrays(base.extraEffects, extra.extraEffects);
  result.dropletRegen = addOptionalNumber(base.dropletRegen, extra.dropletRegen);
  result.maxDroplets = addOptionalNumber(base.maxDroplets, extra.maxDroplets);

  return result;
};
