import {
  getLocationAltarReward,
  isRegisteredAltarLocation,
} from '../data/locations/altarRewardRegistry';
import { compressionAltarBreakthroughReward } from '../data/house/compressionAltarRoom';
import { BreakthroughState } from '../types/breakthrough';
import { CoreFormationAltarStats } from '../types/coreFormationAltarStats';
import { CombatStatistic, CraftingStatistic, Scaling } from '../types/stat';
import { evaluateScaling } from './evaluateScaling';

const sameShape = (a: Scaling, b: Scaling): boolean =>
  a.stat === b.stat && a.scaling === b.scaling && a.eqn === b.eqn;

/** Iterate the player's compressed-at altar list and collect each altar's
 *  `breakthroughReward`. Each altar contributes at most once. */
export const getCoreFormationAltarStats = (
  breakthrough: BreakthroughState,
): CoreFormationAltarStats => {
  const result: CoreFormationAltarStats = {
    combatStats: {},
    craftingStats: {},
    altarContributions: [],
  };

  const compressed = breakthrough.coreFormation?.beatenAltars ?? [];
  const seen = new Set<string>();
  for (const locationName of compressed) {
    if (seen.has(locationName)) continue;
    seen.add(locationName);

    // A beaten-altar entry is either a world-location name (look up its altar
    // reward from the registry) or a house name (house altars are keyed by
    // house name and all share the same breakthrough reward).
    const reward = isRegisteredAltarLocation(locationName)
      ? getLocationAltarReward(locationName)
      : compressionAltarBreakthroughReward;
    if (!reward) continue;

    const combatStats = reward.combatStats ?? {};
    const craftingStats = reward.craftingStats ?? {};

    for (const [stat, scaling] of Object.entries(combatStats) as [CombatStatistic, Scaling][]) {
      if (!scaling) continue;
      const existing = result.combatStats[stat];
      if (existing && sameShape(existing, scaling)) {
        // Same-shape contributions sum. Most altars share the canonical
        // `{ value: x, stat: 'power' }` shape so this is the common path.
        result.combatStats[stat] = { ...existing, value: existing.value + scaling.value };
      } else if (!existing) {
        result.combatStats[stat] = { ...scaling };
      } else {
        // Different-shape collision (e.g. one altar references a different
        // `stat`/`scaling`/`eqn` for the same CombatStatistic key). The
        // previous implementation silently dropped these, causing players to
        // lose altar bonuses whenever an altar's reward shape diverged from
        // the compression-altar default. Add the value to the existing
        // contributor so every altar's numeric contribution is preserved;
        // the existing contributor's shape wins so downstream evaluation
        // still has a single, well-formed Scaling per stat.
        result.combatStats[stat] = { ...existing, value: existing.value + scaling.value };
      }
    }
    for (const [stat, scaling] of Object.entries(craftingStats) as [CraftingStatistic, Scaling][]) {
      if (!scaling) continue;
      const existing = result.craftingStats[stat];
      if (existing && sameShape(existing, scaling)) {
        result.craftingStats[stat] = { ...existing, value: existing.value + scaling.value };
      } else if (!existing) {
        result.craftingStats[stat] = { ...scaling };
      } else {
        // Different-shape collision - preserve the value addition (see
        // combatStats branch above for rationale).
        result.craftingStats[stat] = { ...existing, value: existing.value + scaling.value };
      }
    }

    result.altarContributions.push({
      locationName,
      combatStats: { ...combatStats },
      craftingStats: { ...craftingStats },
    });
  }

  return result;
};

/** Resolve the aggregated altar Scaling values into numeric stat additions
 *  for the given combat / crafting contexts. Used by `createPlayerCombatEntity`
 *  and `createPlayerCraftingEntity` to fold altar bonuses into the live
 *  entity. */
export const resolveAltarStatsNumbers = (
  altarStats: CoreFormationAltarStats,
  combatStatsContext: Record<string, number>,
  craftingStatsContext: Record<string, number>,
): {
  combatStats: Partial<Record<CombatStatistic, number>>;
  craftingStats: Partial<Record<CraftingStatistic, number>>;
} => {
  const combatStats: Partial<Record<CombatStatistic, number>> = {};
  const craftingStats: Partial<Record<CraftingStatistic, number>> = {};
  for (const [stat, scaling] of Object.entries(altarStats.combatStats) as [
    CombatStatistic,
    Scaling,
  ][]) {
    const val = Math.floor(evaluateScaling(scaling, combatStatsContext, 1));
    if (!val) continue;
    combatStats[stat] = val;
  }
  for (const [stat, scaling] of Object.entries(altarStats.craftingStats) as [
    CraftingStatistic,
    Scaling,
  ][]) {
    const val = Math.floor(evaluateScaling(scaling, craftingStatsContext, 1));
    if (!val) continue;
    craftingStats[stat] = val;
  }
  return { combatStats, craftingStats };
};
