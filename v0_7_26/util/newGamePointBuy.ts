import { PhysicalStatistic, physicalStatistics } from '../types/stat';

export type StartingStats = Record<PhysicalStatistic, number>;
export const pointBuyBudget = 30;
export const minimumStartingStat = 8;
export const maximumStartingStat = 15;
export const startingStatCosts: Readonly<Record<number, number>> = {
  8: 0,
  9: 1,
  10: 3,
  11: 6,
  12: 10,
  13: 15,
  14: 21,
  15: 28,
};

export const initialStartingStats: StartingStats = {
  flesh: 8,
  muscles: 8,
  digestion: 8,
  eyes: 8,
  meridians: 8,
  dantian: 8,
};

export const remainingStatPoints = (stats: StartingStats): number =>
  pointBuyBudget -
  physicalStatistics.reduce((total, stat) => total + startingStatCosts[stats[stat]], 0);

export const adjustStartingStat = (
  stats: StartingStats,
  stat: PhysicalStatistic,
  change: -1 | 1,
): StartingStats => {
  const value = stats[stat] + change;
  if (value < minimumStartingStat || value > maximumStartingStat) return stats;
  const next = { ...stats, [stat]: value };
  return remainingStatPoints(next) >= 0 ? next : stats;
};
