import { BreakthroughState, PhysicalStatistic } from '../types';

export interface BodyForgingStats {
  stats: Record<PhysicalStatistic, number>;
}

export const getForgingBreakthroughStats = (breakthrough: BreakthroughState): BodyForgingStats => {
  const defaultStats: BodyForgingStats = {
    stats: {
      eyes: 0,
      meridians: 0,
      dantian: 0,
      muscles: 0,
      digestion: 0,
      flesh: 0,
    },
  };

  if (!breakthrough.bodyForging) {
    return defaultStats;
  }

  const forging = breakthrough.bodyForging.forging;

  if (!forging) {
    return defaultStats;
  }

  const { forgedStats } = forging;

  if (!forgedStats) {
    return defaultStats;
  }

  const result = { ...defaultStats };

  for (let stat in forgedStats) {
    if (forgedStats[stat]) {
      result.stats[stat] += 1;
    }
  }

  return result;
};
