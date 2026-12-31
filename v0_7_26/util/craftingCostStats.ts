import { CraftingStatistic, craftingCostReductionStats } from '../types/stat';

/** Combine independent percentage sources without changing their multiplicative balance. */
export const combineCraftingCostStat = (
  stat: CraftingStatistic,
  current: number,
  source: number,
): number => {
  const result = craftingCostReductionStats.has(stat)
    ? 100 - ((100 - Math.min(100, current)) * (100 - Math.min(100, source))) / 100
    : ((100 + current) * (100 + source)) / 100 - 100;
  return Math.round(result * 1e10) / 1e10;
};

/** Reductions and penalties apply independently. A full reduction makes the cost zero. */
export const getCraftingCostMultiplier = (reduction = 0, penalty = 0): number =>
  (Math.max(0, 100 - reduction) * Math.max(0, 100 + penalty)) / 10000;

export const floorCraftingCost = (cost: number): number =>
  Math.floor(Math.round(Math.max(0, cost) * 1e10) / 1e10);
