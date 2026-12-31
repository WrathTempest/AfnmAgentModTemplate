import { forgedStats } from '../../../data/thresholdEffects/forgedStats';
import type { PhysicalStatistic } from '../../../types/stat';

export function getBuffIncrementBenefits(stat: PhysicalStatistic) {
  return { increment: forgedStats[stat].majorIncrement ?? '' };
}
