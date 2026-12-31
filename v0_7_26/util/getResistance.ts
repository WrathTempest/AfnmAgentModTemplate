export const maxToxicityDiscount = 90;

/**
 * Returns the effective percentage discount applied to toxicity costs.
 * Positive resistance cannot reduce a toxicity cost by more than 90%, while
 * negative resistance remains uncapped and continues to increase toxicity.
 */
export const getToxicityDiscount = (resistance: number): number => {
  return Math.min(resistance, maxToxicityDiscount);
};

export const getToxicityMultiplier = (resistance: number): number => {
  return (100 - getToxicityDiscount(resistance)) / 100;
};
