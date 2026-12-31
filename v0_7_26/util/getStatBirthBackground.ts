import { statBirthBackgrounds, StatBirthBackground } from '../data/statBirthBackgrounds';
import { physicalStatistics } from '../types/stat';
import type { StartingStats } from './newGamePointBuy';
import { minimumStartingStat } from './newGamePointBuy';

// Two-point bands keep a one-point adjustment within a band from rewriting a life story.
export const birthStatBand = (value: number): number =>
  Math.floor((value - minimumStartingStat) / 2);

export const getStatBirthBackground = (stats: StartingStats): StatBirthBackground => {
  const middleStats = physicalStatistics.filter((stat) => stats[stat] >= 10 && stats[stat] < 12);
  const higherStats = physicalStatistics.filter((stat) => stats[stat] >= 12);
  // Recognise broad investment before a lone 12/13 would classify the build as a specialist.
  if (middleStats.length >= 4 && higherStats.length === 1) {
    const focus = higherStats[0];
    if (stats[focus] <= 13) {
      const wide = statBirthBackgrounds.find(
        (entry) => entry.wide === 'focus' && entry.strengths.includes(focus),
      );
      if (!wide) throw new Error(`Missing wide birth background for ${focus}`);
      return wide;
    }
  }
  if (middleStats.length === physicalStatistics.length) {
    const elevens = physicalStatistics.filter((stat) => stats[stat] === 11).length;
    if (elevens >= 2) {
      const pattern = elevens >= 4 ? 'sixfold' : 'steady';
      const wide = statBirthBackgrounds.find((entry) => entry.wide === pattern);
      if (!wide) throw new Error(`Missing wide birth background for ${pattern}`);
      return wide;
    }
  }
  const highestBand = Math.max(...physicalStatistics.map((stat) => birthStatBand(stats[stat])));
  const strengths = physicalStatistics.filter(
    (stat) => highestBand > 0 && birthStatBand(stats[stat]) === highestBand,
  );
  const background = statBirthBackgrounds.find(
    (entry) =>
      !entry.wide &&
      entry.strengths.length === strengths.length &&
      entry.strengths.every((stat) => strengths.includes(stat)),
  );
  if (!background) throw new Error(`Missing birth background for ${strengths.join(', ')}`);
  return background;
};
