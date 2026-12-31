import { Realm, realms } from '../../types/realm';
import { GameLocation } from '../../types';
import { nineMountainSect } from '../../data/locations/sect/nineMountainSect';
import { shenHendaCity } from '../../data/locations/qiCondensation/shenHendaCity';
import { tombOfLuBuLin } from '../../data/locations/qiCondensation/tombOfLuBuLin';
import { vaultOfInfiniteReflections } from '../../data/locations/coreFormation/vaultOfInfiniteReflections';
import { heavenlySwordSect } from '../../data/locations/pillarCreation/heavenlySwordSect';
import { jadeSerpentSect } from '../../data/locations/jadeForest/jadeSerpentSect';
import { celestialJadePavillion } from '../../data/locations/pillarCreation/celestialJadePavillion';
import { shenTianCourt } from '../../data/locations/pillarCreation/shenTianCourt';
import { taiKong } from '../../data/locations/pillarCreation/taiKong';
import { upperYanshiYunIsland } from '../../data/locations/lifeFlourishing/upperYanshiYunIsland';
import { shatterdrift } from '../../data/locations/lifeFlourishing/shatterdrift';
import { stonewake } from '../../data/locations/lifeFlourishing/stonewake';
import { sunkenHall } from '../../data/locations/lifeFlourishing/sunkenHall';
import { theMechanism } from '../../data/locations/lifeFlourishing/theMechanism';
import { shardHollow } from '../../data/locations/lifeFlourishing/shardHollow';
import { innerWorldEnlightenment } from '../../data/locations/lifeFlourishing/innerWorldEnlightenment';
import { innerWorldFate } from '../../data/locations/lifeFlourishing/innerWorldFate';
import { innerWorldIllusion } from '../../data/locations/lifeFlourishing/innerWorldIllusion';

/**
 * High-value main menu backgrounds unlocked at each realm tier.
 *
 * The list is ordered loosely by tier so the pool expands with the selected
 * save's realm. Any background whose tier index is less than or equal to that
 * realm becomes a candidate for random selection on each entry to the menu.
 *
 * Each entry references the in-game `GameLocation` so the menu can pull the
 * background image and its associated music and ambience directly from the
 * location data in `src/data/locations`.
 *
 * Tier mapping follows the progressions called out in the feature request:
 *   - Mundane / Body Forging / Meridian Opening: Nine Mountain Sect only.
 *   - Qi Condensation adds: Shen Henda, Tomb of Lu Bu Lin.
 *   - Core Formation adds: Vault of Infinite Reflections.
 *   - Pillar Creation adds: the new sects.
 *   - Life Flourishing adds: the inner-world/soul-shard delve backdrops.
 */
export interface MainMenuBackgroundEntry {
  location: GameLocation;
  realm: Realm;
}

export const mainMenuBackgrounds: MainMenuBackgroundEntry[] = [
  { location: nineMountainSect, realm: 'mundane' },

  { location: shenHendaCity, realm: 'qiCondensation' },
  { location: tombOfLuBuLin, realm: 'qiCondensation' },

  { location: vaultOfInfiniteReflections, realm: 'coreFormation' },

  { location: heavenlySwordSect, realm: 'pillarCreation' },
  { location: jadeSerpentSect, realm: 'pillarCreation' },
  { location: celestialJadePavillion, realm: 'pillarCreation' },
  { location: shenTianCourt, realm: 'pillarCreation' },
  { location: taiKong, realm: 'pillarCreation' },

  { location: upperYanshiYunIsland, realm: 'lifeFlourishing' },
  { location: shatterdrift, realm: 'lifeFlourishing' },
  { location: stonewake, realm: 'lifeFlourishing' },
  { location: sunkenHall, realm: 'lifeFlourishing' },
  { location: theMechanism, realm: 'lifeFlourishing' },
  { location: shardHollow, realm: 'lifeFlourishing' },
  { location: innerWorldEnlightenment, realm: 'lifeFlourishing' },
  { location: innerWorldFate, realm: 'lifeFlourishing' },
  { location: innerWorldIllusion, realm: 'lifeFlourishing' },
];

/**
 * Returns the backgrounds available by the given realm tier. Earlier unlocks
 * remain candidates alongside newer ones.
 */
export const getAvailableMainMenuBackgrounds = (realm: Realm): MainMenuBackgroundEntry[] => {
  const realmIndex = realms.indexOf(realm);
  return mainMenuBackgrounds.filter((entry) => realms.indexOf(entry.realm) <= realmIndex);
};

/**
 * Picks a random unlocked background entry (its location supplies the image,
 * music and ambience) for use on the main menu. The nine mountain sect entry
 * is always available as the baseline choice.
 */
export const pickMainMenuBackground = (realm: Realm): MainMenuBackgroundEntry => {
  const pool = getAvailableMainMenuBackgrounds(realm);
  return pool[Math.floor(Math.random() * pool.length)];
};

const MOST_RECENT_SAVE_REALM_STORAGE_KEY = 'mainMenuMostRecentSaveRealm';

/**
 * The realm of the most recently played save is cached in localStorage so the
 * menu can pick its background synchronously on mount, before the saves have
 * loaded from disk. Without this the menu would paint a placeholder first
 * and visibly swap once the async save scan completed. Falls back to
 * 'mundane' (nine mountain sect only) on first launch or if the stored
 * value is unrecognised.
 */
export const readCachedMostRecentSaveRealm = (): Realm => {
  try {
    const stored = localStorage.getItem(MOST_RECENT_SAVE_REALM_STORAGE_KEY);
    return realms.find((realm) => realm === stored) ?? 'mundane';
  } catch {
    return 'mundane';
  }
};

export const cacheMostRecentSaveRealm = (realm: Realm): void => {
  try {
    localStorage.setItem(MOST_RECENT_SAVE_REALM_STORAGE_KEY, realm);
  } catch {
    // localStorage unavailable: the next visit just falls back to 'mundane'.
  }
};
