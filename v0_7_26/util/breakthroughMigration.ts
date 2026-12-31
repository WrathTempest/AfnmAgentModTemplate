import type { BreakthroughState } from '../types/breakthrough';
import { realms, type Realm } from '../types/realm';
import { physicalStatistics } from '../types/stat';
import { hasAwakenedAllForgedStats } from './getMeridianEffects';

// These paths intentionally allow advancement without completing the newer
// Meridian Opening milestones. Their recorded names preserve that choice.
const lowerTierMeridianBreakthroughs = new Set(['Shining Meridians', 'Radiant Meridians']);

export function getBreakthroughMigrationStage(realm: Realm, breakthrough: BreakthroughState) {
  const rank = realms.indexOf(realm);
  const forged = physicalStatistics.filter(
    (stat) => breakthrough.bodyForging?.forging?.forgedStats[stat],
  );
  if (
    rank > realms.indexOf('bodyForging') &&
    (breakthrough.migration === 'bodyForging' || forged.length === 0)
  )
    return 'bodyForging';
  if (
    rank > realms.indexOf('meridianOpening') &&
    (breakthrough.migration === 'meridianOpening' ||
      (!hasAwakenedAllForgedStats(breakthrough) &&
        !lowerTierMeridianBreakthroughs.has(breakthrough.previous.meridianOpening?.name ?? '')))
  )
    return 'meridianOpening';
  return undefined;
}
