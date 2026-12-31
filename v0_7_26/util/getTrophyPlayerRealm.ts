import type { PlayerEntity } from '../types/entity';
import { Realm, realms } from '../types/realm';

/**
 * Computes the effective realm used to filter trophy visibility in the
 * Trophy Cabinet. Honours both `realmOverride` (which already affects what
 * NPCs and masteries see) and `contentRealmOverride` (which grants access
 * to shops, auctions, missions, herb garden, recipe library, etc. at the
 * overridden realm tier).
 *
 * The higher of the two realm values wins, matching the pattern used by
 * RecipeLibraryScreen, HerbGardenScreen, and the effectiveContentRealm
 * computation in locationSlice.
 */
export const getTrophyPlayerRealm = (player: PlayerEntity): Realm => {
  const baseRealm = player.realmOverride ?? player.realm;
  const contentRealm = player.contentRealmOverride;
  return contentRealm && realms.indexOf(contentRealm) > realms.indexOf(baseRealm)
    ? contentRealm
    : baseRealm;
};