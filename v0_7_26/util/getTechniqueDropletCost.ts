import type { Technique } from '../types/technique';

/** Returns the Qi Droplet cost after flat reductions, never below one. */
export const getTechniqueDropletCost = (
  technique: Pick<Technique, 'dropletCost'>,
  dropletCostReduction = 0,
): number => {
  const baseCost = technique.dropletCost ?? 0;
  if (baseCost <= 0) {
    return 0;
  }

  return Math.max(1, baseCost - Math.max(0, dropletCostReduction));
};
