import { festivalBakery } from './festivalBakery';
import {
  tutorialFestival,
  tutorialFestivalFormation,
  tutorialFestivalLightning,
  tutorialFestivalNight,
} from './tutorialFestival';
import { GameLocation, RootLocation } from '../../types/location';

import { rebuildAltarRewards } from './altarRewardRegistry';
import { bodyForgingLocations } from './bodyForging/bodyForgingLocations';
import { sectLocations } from './sect/sectLocations';
import { meridianOpeningLocations } from './meridianOpening/meridianOpeningLocations';
import { qiCondensationLocations } from './qiCondensation/qiCondensationLocations';
import { coreFormationLocations } from './coreFormation/coreFormationLocations';
import { pillarCreationLocations } from './pillarCreation/pillarCreationLocations';
import { lifeFlourishingLocations } from './lifeFlourishing/lifeFlourishingLocations';
import { nineMountainSectName } from './locationNames';
import { soulShardLocations } from './soulShard/soulShardLocations';
import { jadeForestLocations } from './jadeForest/jadeForest';
import { expeditionLocations } from './expeditions/expeditionLocations';
import { miscLocations } from './miscLocations/miscLocations';

const allLocations: GameLocation[] = [
  tutorialFestival,
  tutorialFestivalNight,
  tutorialFestivalFormation,
  tutorialFestivalLightning,
  festivalBakery,
  ...sectLocations,
  ...bodyForgingLocations,
  ...meridianOpeningLocations,
  ...qiCondensationLocations,
  ...coreFormationLocations,
  ...pillarCreationLocations,
  ...lifeFlourishingLocations,
  ...soulShardLocations,
  ...jadeForestLocations,
  ...expeditionLocations,
  ...miscLocations,
];

export const locations: GameLocation[] = allLocations;

export const locationMap: { [key: string]: GameLocation } = locations.reduce(
  function (map, obj) {
    map[obj.name] = obj;
    return map;
  },
  {} as { [key: string]: GameLocation },
);

// Build the altar reward registry so `getCoreFormationAltarStats` can resolve
// beaten-altar bonuses without importing this module (avoids a cycle).
rebuildAltarRewards(locations);

/**
 * Root locations for the location discovery system.
 * Each root with a passing condition will have its location tree discovered.
 *
 * The main game root (Nine Mountain Sect) has condition '1' so it's always active.
 * Mods can register additional roots for secret areas, alternative starts, etc.
 */
export const rootLocations: RootLocation[] = [
  {
    locationName: nineMountainSectName,
    condition: '1',
  },
];

/**
 * Marks a location as a root for discovery.
 * The location must already exist in locationMap.
 *
 * @param locationName - Name of the location to mark as root
 * @param condition - Condition expression for when this root is active (use '1' for always)
 */
export const registerRootLocation = (locationName: string, condition: string): void => {
  // Don't add duplicates
  if (rootLocations.some((r) => r.locationName === locationName)) {
    return;
  }
  rootLocations.push({ locationName, condition });
};

console.log('Loaded locations', Date.now());
