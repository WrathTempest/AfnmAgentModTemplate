import { getForgedPathDisplayName } from '../types/forgeThreshold';
import { getForgedStatName } from './getForgedStatName';
import { forgedStats } from '../data/thresholdEffects/forgedStats';
import type { BreakthroughState, PhysicalStatistic } from '../types';
import { physicalStatistics } from '../types/stat';

export function getAwakenedPath(
  breakthrough: BreakthroughState,
  stat: PhysicalStatistic,
): string | undefined {
  if (
    !breakthrough.greaterMeridianOpening?.open ||
    !breakthrough.bodyForging?.forging?.forgedStats[stat]
  )
    return undefined;
  const name = breakthrough.greaterMeridianOpening.opened?.[stat];
  return name && Object.hasOwn(forgedStats[stat].paths, name) ? name : undefined;
}

export function hasAwakenedAllForgedStats(breakthrough: BreakthroughState): boolean {
  const forged = physicalStatistics.filter(
    (stat) => breakthrough.bodyForging?.forging?.forgedStats[stat],
  );
  return (
    forged.length > 0 && forged.every((stat) => getAwakenedPath(breakthrough, stat) !== undefined)
  );
}

export function getCurrentForgedStatName(
  breakthrough: BreakthroughState,
  stat: PhysicalStatistic,
  value: number,
) {
  const name = getAwakenedPath(breakthrough, stat);
  return name
    ? getForgedPathDisplayName(forgedStats[stat].paths[name], value, forgedStats[stat].thresholds)
    : getForgedStatName(stat, value);
}
