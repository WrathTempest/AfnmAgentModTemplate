export type CraftQuality = 'basic' | 'perfect' | 'sublime' | 'failed';

export const craftQualityToName: Record<CraftQuality, string> = {
  basic: 'Basic',
  perfect: 'Perfect',
  sublime: 'Sublime',
  failed: 'Failed',
};

/**
 * Qi multipliers for crafting rewards.
 * These are applied to getRealmQi(realm, 'Early') * getQiAbsorptionMultiplier()
 * Failed crafts use basic multiplier (reward is halved separately)
 */
export const CRAFT_QI_MULTIPLIERS: Record<CraftQuality, number> = {
  failed: 0.006,
  basic: 0.006,
  perfect: 0.012,
  sublime: 0.024,
};

export function getCraftQiMultiplier(craftState: CraftQuality): number {
  return CRAFT_QI_MULTIPLIERS[craftState];
}
