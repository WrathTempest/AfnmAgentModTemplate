import { Realm, RealmProgress, realms, realmProgress } from '../../types/realm';
import { physicalStatistics, type PhysicalStatistic } from '../../types/stat';

// Total new points available in each realm, excluding minor breakthroughs.
// This is a full-collection budget, not the enemy balancing estimate.
// See design/challenge-seal-stat-budget.md for the source audit and assumptions.
const realmStatRewards: Record<Realm, number> = {
  mundane: 0,
  bodyForging: 1 + 3, // True Awakening, Threefold Foundation lifetime cap
  meridianOpening: 3, // One point per forged stat on breakthrough (up to three)
  qiCondensation: 3 + 6 + 5, // Forged stats again, Ninefold Reservoir, Crystal Pressurized
  coreFormation: 5, // Marrow Refinement lifetime cap
  pillarCreation: 6 + 12, // Ninefold Pillar, six Pillar Remnant pills twice each
  lifeFlourishing: 18 + 4 + 10, // Positive pillar shards, Vital Refinement, delve rewards
  worldShaping: 0,
  innerGenesis: 0,
  soulAscension: 0,
};

export function getChallengerStatBudget(realm: Realm, progress: RealmProgress): number {
  const index = realms.indexOf(realm);
  // A broad 30-point starting purchase yields 64 physical points. Mundane
  // starts at Late, so it contributes no minor-breakthrough rewards.
  const minorPoints = index === 0 ? 0 : (index - 1) * 2 + realmProgress.indexOf(progress);
  return (
    64 +
    minorPoints +
    realms.slice(0, index + 1).reduce((total, current) => total + realmStatRewards[current], 0)
  );
}

export function getChallengerPhysicalStats(
  realm: Realm,
  progress: RealmProgress,
  ratios?: Record<string, number> | null,
): Record<PhysicalStatistic, number> {
  const weights = {
    eyes: Math.max(0, ratios?.eyes ?? 1 / 6),
    meridians: Math.max(0, ratios?.meridians ?? 1 / 6),
    dantian: Math.max(0, ratios?.dantian ?? 1 / 6),
    muscles: Math.max(0, ratios?.muscles ?? 1 / 6),
    digestion: Math.max(0, ratios?.digestion ?? 1 / 6),
    flesh: Math.max(0, ratios?.flesh ?? 1 / 6),
  };
  const total = Object.values(weights).reduce((sum, value) => sum + value, 0);
  const pool = getChallengerStatBudget(realm, progress);
  const stats: Record<PhysicalStatistic, number> = {
    eyes: 0,
    meridians: 0,
    dantian: 0,
    muscles: 0,
    digestion: 0,
    flesh: 0,
  };
  let allocated = 0;
  const remainders = physicalStatistics.map((stat) => {
    const exactValue = (total > 0 ? weights[stat] / total : 1 / 6) * pool;
    const wholeValue = Math.floor(exactValue);
    stats[stat] = wholeValue;
    allocated += wholeValue;
    return { stat, remainder: exactValue - wholeValue };
  });

  // Physical stats are whole points. Assign leftover points by largest
  // remainder so the distribution stays close to the submitted ratios while
  // still using the realm's complete stat budget.
  remainders.sort((a, b) => b.remainder - a.remainder);
  for (let remaining = pool - allocated, index = 0; remaining > 0; remaining -= 1, index += 1) {
    stats[remainders[index % remainders.length].stat] += 1;
  }

  return stats;
}
