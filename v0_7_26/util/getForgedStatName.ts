import { forgedStats } from '../data/thresholdEffects/forgedStats';
import { getForgedPathDisplayName } from '../types/forgeThreshold';
import type { PhysicalStatistic } from '../types/stat';

export function getForgedStatName(stat: PhysicalStatistic, value: number) {
  const definition = forgedStats[stat];
  return getForgedPathDisplayName(definition.base, value, definition.thresholds);
}
