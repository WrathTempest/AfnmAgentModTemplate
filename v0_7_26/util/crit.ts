export const critMultiplierPerExcessChance = 1.5;
export const critMultiplierPerExcessOvercrit = 2.5;

/**
 * Calculate crit multiplier with overflow conversion or overcrit re-rolls
 * @param critChance - The total crit chance (can be > 100%)
 * @param critDamage - The crit damage multiplier (as percentage, e.g., 200 for 2x)
 * @param overcrit - Overcrit percentage. On a successful crit, multiplies crit chance by this
 *   percentage (floored) and re-rolls. Repeats until missing or 9 additional rolls.
 *   Excess overcrit above 90% converts to bonus crit damage at a 1:2.5 ratio.
 * @returns Object with multiplier to apply to power and whether a crit occurred
 *
 * Excess crit chance above 100% always converts to bonus crit damage at a 1:1.5 ratio.
 * When overcrit > 0: on each successful crit, roll again at floor(currentChance * overcrit / 100).
 * Each extra crit adds one to the crit count. Total multiplier = baseMultiplier * critCount (linear).
 */
export const calculateOvercrit = (
  critChance: number,
  critDamage: number,
  overcrit: number = 0,
  overcritCapBonus: number = 0,
  chainGrowth: number = 0,
): { multiplier: number; critCount: number; didCrit: boolean } => {
  // Single crit roll at min(critChance, 100%)
  const actualCritChance = Math.min(critChance, 100);
  const didCrit = Math.random() * 100 < actualCritChance;

  if (!didCrit) {
    return { multiplier: 1, critCount: 0, didCrit: false };
  }

  const excessCritChance = Math.max(0, critChance - 100);
  const excessOvercrit = Math.max(0, overcrit - 90);
  const effectiveCritDamage =
    critDamage +
    excessCritChance * critMultiplierPerExcessChance +
    excessOvercrit * critMultiplierPerExcessOvercrit;
  let multiplier = effectiveCritDamage / 100;
  let critCount = 1;

  if (overcrit > 0) {
    // Overcrit is a percentage: multiply current crit chance by overcrit% (floored) for each re-roll.
    // Stop on first miss or after 9 additional rolls. Each extra crit adds to the crit count.
    // Total multiplier = baseMultiplier * critCount (linear stacking).
    const cappedOvercrit = Math.min(overcrit, Math.min(99, 90 + Math.max(0, overcritCapBonus)));
    let currentChance = actualCritChance;
    for (let i = 0; i < 9; i++) {
      currentChance = Math.floor((currentChance * cappedOvercrit) / 100);
      if (currentChance <= 0) break;
      if (Math.random() * 100 < Math.min(currentChance, 100)) {
        critCount++;
      } else {
        break;
      }
    }
  }

  // The initial crit and first overcrit retain their normal contributions.
  let contributions = 1;
  for (let roll = 0; roll < critCount - 1; roll++) {
    contributions += Math.pow(1 + chainGrowth / 100, roll);
  }
  multiplier *= contributions;

  return { multiplier, critCount, didCrit: true };
};

/** Shared by combat and crafting. Inactive buffs contribute nothing. */
export const getOvercritChainGrowth = (entity: {
  buffs: readonly { stacks: number; overcritChainGrowth?: number }[];
}): number =>
  entity.buffs.reduce(
    (sum, buff) => sum + (buff.stacks > 0 ? (buff.overcritChainGrowth ?? 0) : 0),
    0,
  );
