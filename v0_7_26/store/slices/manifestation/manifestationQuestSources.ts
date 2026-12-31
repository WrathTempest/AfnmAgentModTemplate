import type { GameLocation, RequestBoardBuilding } from '../../../types/location';
import type { Realm } from '../../../types/realm';
import type { ManifestationRng } from '../../../data/manifestation/actions/actionTypes';
import { findBuilding } from '../../../data/manifestation/actions/shared';
import { evalExp } from '../../../util/evalExpNoFloor';

const distance = (a: GameLocation, b: GameLocation): number =>
  Math.hypot(a.position.x - b.position.x, a.position.y - b.position.y);

const conditionPasses = (condition: string, flags: Record<string, number>): boolean =>
  !condition || evalExp(condition, flags) > 0;

/** True when a request board at this location has at least one realm-matched, condition-passing posting. */
const hasAvailableBoardQuest = (
  location: GameLocation,
  flags: Record<string, number>,
  playerRealm: Realm,
): boolean => {
  const board = findBuilding(location, 'requestBoard') as RequestBoardBuilding | undefined;
  if (!board) return false;
  const pool = board.requests?.[playerRealm] ?? [];
  return pool.some((req) => conditionPasses(req.condition, flags));
};

/**
 * A location counts as a quest source if it has a guild (rank-gated quests are
 * resolved at pickup, with synthesis as fallback) or a request board with an
 * available posting for the manifestation's effective realm.
 */
export const locationIsQuestSource = (
  location: GameLocation,
  flags: Record<string, number>,
  playerRealm: Realm,
): boolean => {
  if (findBuilding(location, 'guild')) return true;
  return hasAvailableBoardQuest(location, flags, playerRealm);
};

/** Up to `n` nearest quest-source locations other than the current one, nearest first. */
export const nearestQuestSources = (
  current: GameLocation,
  discovered: GameLocation[],
  flags: Record<string, number>,
  playerRealm: Realm,
  n = 3,
): GameLocation[] => {
  return discovered
    .filter((l) => l.name !== current.name && locationIsQuestSource(l, flags, playerRealm))
    .sort((a, b) => distance(current, a) - distance(current, b))
    .slice(0, n);
};

/**
 * Pick one of the nearest quest sources, weighted toward the closest. Returns
 * undefined when no source is reachable in the discovered set.
 */
export const pickNearestQuestSource = (
  current: GameLocation,
  discovered: GameLocation[],
  flags: Record<string, number>,
  playerRealm: Realm,
  rng: ManifestationRng,
): GameLocation | undefined => {
  const sources = nearestQuestSources(current, discovered, flags, playerRealm);
  if (sources.length === 0) return undefined;
  // Inverse-CDF weighted pick: nearest gets the highest weight.
  const weighted = sources.map((location, idx) => ({
    location,
    score: rng.next() / (sources.length - idx),
  }));
  weighted.sort((a, b) => a.score - b.score);
  return weighted[0].location;
};
