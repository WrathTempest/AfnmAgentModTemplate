import { migrateCraftingCostStats } from './migrateCraftingCostStats';
import { migrateFormlessItems } from './migrateFormlessItems';
import {
  migrateLanternheartFlames,
  remapLanternheartFlameFavoriteKeys,
} from './migrateLanternheartFlames';
import { migrateVitalityHealth } from './migrateVitalityHealth';
import { migrateLegacyTutorial } from './migrateLegacyTutorial';
import { restartLegacyOpening } from './restartLegacyOpening';
import { restoreTutorialProgress } from './tutorial';
import { compare } from 'compare-versions';
import type { AnimationType } from '../types/entityImage';

import { piLipName } from '../data/characters/piLip/piLipFlags';
import { aeiMaName } from '../data/characters/aeiMa/aeiMaFlags';
import { ziLiangName } from '../data/characters/ziLiang/ziLiangFlags';
import { lingxiGianName } from '../data/characters/lingxiGian/lingxiGianFlags';

import { cloneDeep, isMatchWith } from 'lodash';
import { getFullMasteryPool } from '../data/techniques/mastery/mastery';
import { techniqueMap } from '../data/techniques/techniques';
import type { RootState } from '../store';
import type { CraftingBuff } from '../types/craftingBuff';
import { getMineStrata } from '../store/slices/mineSlice';
import { MineChamber } from '../types/mine';
import { rarities } from '../types/rarity';
import { realmToTier, realms } from '../types/realm';
import { physicalStatistics, socialStatistics } from '../types/stat';
import { getFullItem } from './getFullItem';
import { itemMap } from '../data/items/items';
import {
  nineFatesFlameIV,
  nineFatesFlameV,
  nineFatesFlameVI,
} from '../data/items/flames/nineFatesFlame';
import { getItemKey } from './itemMatching';
import { rollDropHarmony } from './harmonyAugment';
import type { HarmonyAugment } from '../types/item';
import type {
  LocationContentsState,
  HerbFieldState,
  LocationHerbFieldState,
  InventoryItemState,
  PerMineState,
  MineSliceState,
  MineViewportState,
  TournamentSliceState,
} from '../types/reduxState';
import { getMineConfig } from '../data/mine/mineConfigs';
import { yinyingMineId } from '../data/mine/yinyingMineConfig';
import { getSectPromotionRuleByTournamentId } from '../data/sect/sectPromotionSchedule';
import { createSectPromotionEvent } from '../data/calendar/sectPromotionEvent';
import type { Viewport } from 'reactflow';
import type { RoomDef } from '../types/house';
import type { EnemyEntity, StoredStance, StoredStyle } from '../types/entity';
import { tournamentConfig } from '../data/tournament/configs';
import { starsToBeat } from '../data/tournament/tournamentCraftRound';
import {
  clearTournamentEntrants,
  tournamentEntrants,
} from '../data/tournament/tournamentEntrants';
import { migrateCraftingMissionsToMissionHall } from './migrateCraftingMissionsToMissionHall';
import { migrateSectMissionHall } from './migrateSectMissionHall';
import { migrateSectDiscipleRoom } from './migrateSectDiscipleRoom';
import { migrateNorthernWastesUnlocks } from './migrateNorthernWastesUnlocks';
import { migrateMineStoryVaults } from './migrateMineStoryVaults';

/** Legacy mastery shape used before v0.2.0. The "effects" array was replaced with a single "effect" field. */
interface LegacyEffectMastery {
  kind: 'effect';
  condition: unknown;
  effects: unknown[];
  effect?: unknown;
}

/** Legacy herb field state used before v0.5.26, before the location-based structure was introduced. */
interface LegacyHerbFieldState {
  soilCondition?: Record<string, unknown>;
  currentCrop?: unknown;
  currentGrowthDays?: number;
  cropQueue?: unknown[];
  formation?: string;
  harvest?: unknown[];
}
import { northernRoad } from '../data/locations/qiCondensation/northernRoad';
import { ExplorationLink } from '../types/location';
import { getExplorationUnlockFlag } from './locationUtils';
import { reststopEnterComplete } from '../data/quests/questFlags';
import { jiaoRestStopEnterTrigger } from '../data/events/jiaoRestStopEnter';
import uuid from 'v4-uuid';
import { generateStyleName } from './generateTechniqueName';
import { herbGardenName } from '../data/locations/locationNames';
import referencePath from '../assets/player/male/01.png';
import { KnownCraftingTechnique } from '../types';
import { characterMap } from '../data/characters/characters';
import { roomMap } from '../data/house/rooms';
import { tr } from './translation';
import { triggeredEvents } from '../data/events/triggeredEvents';
import { flag } from './flag';
import { pillarTilePill } from '../data/items/pills/consumablePills/pillarTilePill';
import { migratePillarTilePool } from '../screens/pillarGrid/pillarUtils';
import { initialGrid } from '../screens/pillarGrid/initialGrid';
import {
  forgelordsWorkshopQuest4,
  wastelandIngotQuestOffered,
} from '../data/quests/forgelordsWorkshop';
import { slipCombatMissions } from '../data/quests/sectLocations/slipMissions';
import { unseenCalamity } from '../data/quests/moHaolang/unseenCalamity';
import { unseenCalamityStepsVersion } from '../data/quests/moHaolang/unseenCalamityFlags';
import { eighthMountainUnlocked } from '../data/flags/unlockFlags';
import {
  firstElderOriginsStoryHeard,
  firstElderRealmbreakerAsked,
  tutorialComplete,
} from '../data/quests/questFlags';
import { secondToThird } from '../data/quests/immortalFangSociety/promotion/secondToThird';
import { earthwoodNectarRecipe } from '../data/items/recipes/breakthrough/earthwoodNectarRecipe';

/** Strip any build suffix (e.g. '-patreon', '-2026-02-22-nightly') from a version string before semver comparison. */
export const normalizeVersion = (version: string): string => version.split('-')[0];

/** Auto-favourite protected items already owned by each save once. */
const migrateProtectedItemFavorites = (fullState: RootState): boolean => {
  const flags = fullState.gameData.flags ?? {};
  fullState.gameData.flags = flags;

  let madeChange = false;
  const migrateKind = (migrationFlag: string, kind: 'battle_treasure' | 'mount') => {
    if (flags[migrationFlag]) return;

    const favoriteKeys = fullState.inventory.items
      .filter((item) => itemMap[item.name]?.kind === kind)
      .map(getItemKey);
    if (favoriteKeys.length > 0) {
      fullState.inventory = {
        ...fullState.inventory,
        favoritedItems: [
          ...new Set([...(fullState.inventory.favoritedItems ?? []), ...favoriteKeys]),
        ],
      };
    }

    flags[migrationFlag] = 1;
    madeChange = true;
  };

  migrateKind('battleTreasureFavoritesMigrated', 'battle_treasure');
  migrateKind('mountFavoritesMigrated', 'mount');

  return madeChange;
};

/** Recover the First Elder story history for saves made before it had a lasting flag. */
const migrateFirstElderMakerStoryHeard = (fullState: RootState): boolean => {
  const flags = fullState.gameData.flags;
  if (
    !flags ||
    flags[firstElderOriginsStoryHeard] ||
    flags[firstElderRealmbreakerAsked] !== 0
  ) {
    return false;
  }

  const questProgress = fullState.quests.quests.find(
    (quest) => quest.name === secondToThird.name,
  );
  if (!questProgress?.completed.includes(0)) return false;

  flags[firstElderOriginsStoryHeard] = 1;
  return true;
};

const migrateV0_2_0 = (fullState: RootState) => {
  // migrate mine chambers (legacy single-mine shape, before v0.6.57 wrapping).
  const mineState = fullState.mine as unknown as PerMineState;
  mineState.tiles = { ...mineState.tiles };
  for (const entry of Object.entries(mineState.tiles)) {
    const newEntry = { ...entry[1] };
    newEntry.chambers = newEntry.chambers.map((e) => ({ ...e }));

    const tier = getMineStrata(newEntry.y);

    for (const chamber of newEntry.chambers) {
      const legacy: MineChamber = chamber.chamber as unknown as MineChamber;
      chamber.chamber = {
        name: legacy?.name ?? 'locked',
        realm: tier.realm,
        realmProgress: tier.progress,
      };
    }

    mineState.tiles[entry[0]] = newEntry;
  }

  // migrate masteries
  for (const technique of fullState.player.player.knownTechniques) {
    if (technique.mastery) {
      for (let i = 0; i < technique.mastery.length; i++) {
        const realm = realms[i + 1];
        const pool = getFullMasteryPool(techniqueMap[technique.name], realm);

        const toMatch = technique.mastery[i];

        let found = false;
        for (const entry of Object.entries(pool)) {
          for (const rarity of rarities) {
            let mastery: LegacyEffectMastery | object = entry[1][
              rarity
            ] as unknown as LegacyEffectMastery;
            if ((mastery as LegacyEffectMastery).kind === 'effect') {
              const legacyMastery = mastery as LegacyEffectMastery;
              mastery = {
                kind: 'effect',
                condition: legacyMastery.condition,
                effect: legacyMastery.effects[0],
              };
            }

            const isEqual = isMatchWith(toMatch, mastery, (v1, v2, key) => {
              return key === 'rarity' || key === 'icon' ? true : undefined;
            });

            if (isEqual) {
              technique.mastery[i] = {
                name: entry[0],
                tier: rarity,
              };
              found = true;
              break;
            }
          }
          if (found) {
            break;
          }
        }

        if (!found) {
          for (const entry of Object.entries(pool)) {
            const rarity = 'resplendent';
            let mastery: LegacyEffectMastery | object = entry[1][
              rarity
            ] as unknown as LegacyEffectMastery;
            if ((mastery as LegacyEffectMastery).kind === 'effect') {
              const legacyMastery = mastery as LegacyEffectMastery;
              mastery = {
                kind: 'effect',
                condition: legacyMastery.condition,
                effect: legacyMastery.effects[0],
              };
            }

            const isEqual = isMatchWith(toMatch, mastery, (v1, v2, key) => {
              return key !== 'kind' ? true : undefined;
            });

            if (isEqual) {
              technique.mastery[i] = {
                name: entry[0],
                tier: rarity,
              };
              found = true;
              break;
            }
          }
        }

        if (!found) {
          technique.mastery[i] = {
            name: Object.entries(pool)[0][0],
            tier: 'qitouched',
          };
        }
      }
    }
  }
};

const migrateV0_3_2 = (fullState: RootState) => {
  const player = fullState.player.player;

  if (player.clothing) {
    player.clothing = { name: player.clothing as unknown as string };
  }

  if (player.talismans) {
    for (let i = 0; i < player.talismans.length; i++) {
      player.talismans[i] = { name: player.talismans[i] as unknown as string };
    }
  }

  if (player.artefacts) {
    for (let i = 0; i < player.artefacts.length; i++) {
      player.artefacts[i] = { name: player.artefacts[i] as unknown as string };
    }
  }

  if (player.cauldron) {
    player.cauldron = { name: player.cauldron as unknown as string };
  }

  if (player.flame) {
    player.flame = { name: player.flame as unknown as string };
  }

  if (player.mount) {
    player.mount = { name: player.mount as unknown as string };
  }
};

const migrateV0_4_5 = (fullState: RootState) => {
  if (
    fullState.gameData.flags[
      getExplorationUnlockFlag(northernRoad, northernRoad.unlocks[0] as ExplorationLink)
    ]
  ) {
    fullState.gameData.flags[reststopEnterComplete] = 1;
    fullState.gameData.flags[jiaoRestStopEnterTrigger.name] = 1;
    fullState.gameData.flags[jiaoRestStopEnterTrigger.name + 'Started'] = 1;
  }
};

const migrateV0_5_2 = (fullState: RootState) => {
  if (fullState.player.player.currentStyle) {
    fullState.player.player.currentStyle.id = uuid();
  }
  if (fullState.player.player.storedStyles) {
    for (const style of fullState.player.player.storedStyles) {
      style.id = uuid();

      if (style.autoName) {
        style.name = generateStyleName(style);
      }
    }

    if (fullState.player.player.currentStyle) {
      fullState.player.player.storedStyles.push(fullState.player.player.currentStyle);
    }
  }
};

const migrateV0_5_26 = (fullState: RootState) => {
  // Migrate herb field state to new location-based structure
  if (fullState.herbField && !fullState.herbField.locations) {
    // Get the old state structure
    const oldState = fullState.herbField as unknown as LegacyHerbFieldState;

    // Create the new structure
    const newState: HerbFieldState = {
      locations: {},
    };

    // Move the existing herb field data to the herbGarden location
    if (Object.keys(oldState).length > 0) {
      const gardenEntry: LocationHerbFieldState = {
        formation: oldState.formation,
      };
      newState.locations[herbGardenName] = gardenEntry;
    }

    // Update the state
    fullState.herbField = newState;
  }
};

const migrateV0_6_3 = (fullState: RootState) => {
  fullState.player.player.craftingTechniques = (
    fullState.player.player.craftingTechniques as unknown as string[]
  ).map((technique: string): KnownCraftingTechnique => ({ technique }));
};

/**
 * Migrates existing saves that have companions at the Partner (index 4) or Dao Partner (index 5)
 * tier to the new 'lovers' relationshipPath. Companions at SwornSibling (index 3)
 * without a path set are left as-is (they are the decision tier in the base relationship array).
 */
/**
 * v0.6.57 introduced per-mine state. Pre-migration the slices held a single
 * mine's state at the slice root; we wrap that under the legacy mine id
 * (yinying) so existing saves continue exploring the same yinying mine.
 */
const migrateV0_6_57 = (fullState: RootState) => {
  // Mine slice: { tiles, reached, ... } -> { mines: { yinying: { ... } } }
  const legacyMine = fullState.mine as unknown as Partial<PerMineState> & Partial<MineSliceState>;
  if (!legacyMine.mines) {
    const wrapped: MineSliceState = { mines: {} };
    if (legacyMine.tiles) {
      wrapped.mines[yinyingMineId] = {
        tiles: legacyMine.tiles,
        reached: legacyMine.reached ?? [],
        lastReached: legacyMine.lastReached,
        seed: legacyMine.seed,
        placedUniqueChambers: legacyMine.placedUniqueChambers,
      };
    }
    fullState.mine = wrapped;
  }

  // Mine viewport: { mineViewport } -> { viewports: { yinying: viewport } }
  const legacyViewport = fullState.mineViewport as unknown as {
    mineViewport?: Viewport;
  } & Partial<MineViewportState>;
  if (!legacyViewport.viewports) {
    const wrapped: MineViewportState = { viewports: {} };
    if (legacyViewport.mineViewport) {
      wrapped.viewports[yinyingMineId] = legacyViewport.mineViewport;
    }
    fullState.mineViewport = wrapped;
  }
};

const migrateV0_6_45 = (fullState: RootState) => {
  const companionNames = [piLipName, aeiMaName, ziLiangName, lingxiGianName];
  const characterData = fullState.characters?.characterData;
  if (!characterData) return;

  for (const name of companionNames) {
    const data = characterData[name];
    if (!data) continue;
    // If already on a path, skip
    if (data.relationshipPath) continue;

    // Old index 4 = partner (now lovers path index 0)
    // Old index 5 = dao partner (now lovers path index 1)
    if (data.relationshipIndex >= 4) {
      data.relationshipPath = 'lovers';
      data.relationshipIndex = data.relationshipIndex - 4;
    }
  }
};

const fixInvalidEquipment = (fullState: RootState): boolean => {
  const player = fullState.player.player;
  const inventory = fullState.inventory;

  let madeChange = false;
  if (player.clothing) {
    const full = getFullItem(player.clothing);
    if (!full || full.kind !== 'clothing') {
      inventory.items.push(player.clothing as unknown as InventoryItemState);
      player.clothing = undefined;
      madeChange = true;
    }
  }

  for (let i = 0; i < player.artefacts.length; i++) {
    const artefact = player.artefacts[i];
    if (artefact) {
      const full = getFullItem(artefact);
      if (!full || full.kind !== 'artefact') {
        inventory.items.push(artefact as unknown as InventoryItemState);
        player.artefacts[i] = undefined;
        madeChange = true;
      }
    }
  }

  for (let i = 0; i < player.talismans.length; i++) {
    const talisman = player.talismans[i];
    if (talisman) {
      const full = getFullItem(talisman);
      if (!full || full.kind !== 'talisman') {
        inventory.items.push(talisman as unknown as InventoryItemState);
        player.talismans[i] = undefined;
        madeChange = true;
      }
    }
  }

  if (player.cauldron) {
    const full = getFullItem(player.cauldron);
    if (!full || full.kind !== 'cauldron') {
      inventory.items.push(player.cauldron as unknown as InventoryItemState);
      player.cauldron = undefined;
      madeChange = true;
    }
  }

  if (player.flame) {
    const full = getFullItem(player.flame);
    if (!full || full.kind !== 'flame') {
      inventory.items.push(player.flame as unknown as InventoryItemState);
      player.flame = undefined;
      madeChange = true;
    }
  }

  return madeChange;
};

/**
 * Removes any inventory items that are missing a name. Such items are invalid
 * (every real item has a stable English name) and cause crashes when resolved.
 * Runs on every load (not version-gated) so corrupted saves are always repaired.
 */
const removeNamelessItems = (fullState: RootState): boolean => {
  const inventory = fullState.inventory;
  if (!inventory?.items) return false;

  const cleaned = inventory.items.filter((item) => item.name);
  if (cleaned.length === inventory.items.length) return false;

  inventory.items = cleaned;
  return true;
};

const isLegacyFirstStanceRule = (
  rule: unknown,
): rule is { kind: 'first'; position?: unknown } =>
  typeof rule === 'object' && rule !== null && 'kind' in rule && rule.kind === 'first';

const migrateLegacyStanceRules = (fullState: RootState): boolean => {
  let madeChange = false;

  const migrateStances = (stances: StoredStance[] | undefined): void => {
    for (const stance of stances ?? []) {
      const rule: unknown = stance.stanceRule;
      if (!isLegacyFirstStanceRule(rule)) continue;

      stance.stanceRule = {
        kind: 'opener',
        position: typeof rule.position === 'number' ? rule.position : 0,
      };
      madeChange = true;
    }
  };

  const migrateStyle = (style: StoredStyle | undefined): void => {
    migrateStances(style?.stances);
  };

  const player = fullState.player.player;
  migrateStances(player.stances);
  migrateStyle(player.currentStyle);
  for (const style of player.storedStyles ?? []) migrateStyle(style);

  for (const figment of fullState.breakthrough.lifeFlourishing?.storedFigments ?? []) {
    migrateStances(figment.stances);
    migrateStyle(figment.currentStyle);
    for (const style of figment.storedStyles ?? []) migrateStyle(style);
  }

  return madeChange;
};

const fixNan = (fullState: RootState): boolean => {
  const player = fullState.player.player;
  const inventory = fullState.inventory;

  let madeChange = false;
  if (isNaN(inventory.money)) {
    inventory.money = 1;
    madeChange = true;
  }
  if (isNaN(inventory.favour)) {
    inventory.favour = 1;
    madeChange = true;
  }

  for (const item of inventory.items) {
    if (isNaN(item.stacks)) {
      item.stacks = 1;
      madeChange = true;
    }
  }

  for (const recipe of inventory.recipes) {
    if (isNaN(recipe.basicCount)) {
      recipe.basicCount = 1;
      madeChange = true;
    }
  }

  for (const recipe of inventory.recipes) {
    if (isNaN(recipe.perfectCount)) {
      recipe.perfectCount = 1;
      madeChange = true;
    }
  }

  if (isNaN(player.hp)) {
    player.hp = 1;
    madeChange = true;
  }
  if (isNaN(player.qi)) {
    player.qi = 1;
    madeChange = true;
  }
  if (player.qiDroplets && isNaN(player.qiDroplets)) {
    player.qiDroplets = 1;
    madeChange = true;
  }

  for (const stat of physicalStatistics) {
    if (isNaN(player.physicalStats[stat])) {
      player.physicalStats[stat] = 10;
      madeChange = true;
    }
  }

  if (!player.socialStats) {
    player.socialStats = {
      charisma: 100,
      lifespan: 90,
      age: 18,
      battlesense: 0,
      craftskill: 0,
      artefactslots: 1,
      talismanslots: 1,
      condenseEfficiency: 0,
      pillsPerRound: 1,
      pillReplication: 0,
    };
    madeChange = true;
  }

  for (const stat of socialStatistics) {
    // JSON serialises NaN as null, so existing saves can carry the value as null
    // too. Treat both as broken and reset to the stat's default.
    const current = player.socialStats[stat];
    if (current == null || isNaN(current)) {
      switch (stat) {
        case 'charisma':
          player.socialStats[stat] = 100;
          break;
        case 'age':
          player.socialStats[stat] = 18;
          break;
        case 'lifespan':
          player.socialStats[stat] = 100;
          break;
        case 'battlesense':
          player.socialStats[stat] = 1;
          break;
        case 'craftskill':
          player.socialStats[stat] = 1;
          break;
        case 'artefactslots':
          player.socialStats[stat] = 1;
          break;
        case 'talismanslots':
          player.socialStats[stat] = 1;
          break;
        case 'condenseEfficiency':
          player.socialStats[stat] = 0;
          break;
        case 'pillsPerRound':
          player.socialStats[stat] = 1;
          break;
        case 'pillReplication':
          player.socialStats[stat] = 0;
          break;
      }
      madeChange = true;
    }
  }

  return madeChange;
};

/**
 * Recursively searches through an object and fixes file:/// paths to use the correct directory structure.
 * This addresses issues with saved paths pointing to previous version locations.
 */
export const fixImagePaths = (obj: unknown): boolean => {
  if (!obj) return false;

  const appPath = referencePath.replace(referencePath.split('/').pop() ?? '', '');

  let madeChange = false;
  const filePrefix = 'file:///';

  if (typeof obj === 'string' && obj.startsWith(filePrefix)) {
    // Extract just the filename from the path
    const originalPath = obj;
    const filename = obj.split('/').pop();

    // Create a new path using the current app directory
    const newPath = `${appPath}/${filename}`;

    // If we made a change, return true
    if (originalPath !== newPath) {
      obj = newPath;
      madeChange = true;
    }

    return madeChange;
  }

  if (typeof obj !== 'object') {
    return false;
  }

  // Handle arrays
  if (Array.isArray(obj)) {
    for (let i = 0; i < obj.length; i++) {
      const elementFixed = fixImagePaths(obj[i]);
      madeChange = madeChange || elementFixed;
    }
    return madeChange;
  }

  // Handle objects
  for (const key in obj) {
    if (Object.prototype.hasOwnProperty.call(obj, key)) {
      if (typeof obj[key] === 'string' && obj[key].startsWith(filePrefix)) {
        // Handle the case where the value itself is a file path string
        const originalPath = obj[key];
        const filename = originalPath.split('/').pop();

        // Create a new path using the current app directory - maintain just the filename
        obj[key] = `${appPath}/${filename}`;
        madeChange = true;
      } else if (typeof obj[key] === 'object' && obj[key] !== null) {
        // Recursively process nested objects
        const nestedFixed = fixImagePaths(obj[key]);
        madeChange = madeChange || nestedFixed;
      }
    }
  }

  return madeChange;
};

const fixTutorials = (fullState: RootState): boolean => {
  const tutorial = fullState.tutorial;
  if (!tutorial.currentTutorial) return false;
  if (tutorial.currentTutorial.contexts) {
    return restoreTutorialProgress(tutorial);
  }
  fullState.gameData.flags[tutorial.currentTutorial.name + 'Completed'] = 1;
  tutorial.currentTutorial = undefined;
  tutorial.currentStep = 0;
  return true;
};

const migrateMapEventsToIds = (state: RootState): boolean => {
  let madeChange = false;

  if (state.location?.locations) {
    for (const locationName in state.location.locations) {
      const locationState = state.location.locations[locationName];

      // Check if this location has the old currentMapEvent field
      const legacyLocationState = locationState as LocationContentsState & {
        currentMapEvent?: { name?: string };
      };
      if (legacyLocationState.currentMapEvent) {
        const oldEvent = legacyLocationState.currentMapEvent;

        // Convert to new format - store just the name
        if (oldEvent && typeof oldEvent === 'object' && oldEvent.name) {
          locationState.currentMapEventName = oldEvent.name;
          madeChange = true;
        }

        // Remove the old field
        delete legacyLocationState.currentMapEvent;
      }
    }
  }

  return madeChange;
};

/**
 * Migrate base64 custom images to file paths
 */
const migrateCustomImages = async (state: RootState): Promise<boolean> => {
  let madeChange = false;

  // Check if player has custom images that need migration
  if (state.player?.player) {
    const player = state.player.player;

    // Migrate legacy customImagePath
    if (player.customImagePath && player.customImagePath.startsWith('data:')) {
      if (window.myFS?.saveBase64AsCustomImage) {
        const fileName = await window.myFS.saveBase64AsCustomImage(player.customImagePath);
        if (fileName) {
          player.customImagePath = fileName;
          madeChange = true;
          console.log('Migrated legacy customImagePath to file:', fileName);
        }
      }
    }

    // Migrate new customImages object
    if (player.customImages) {
      const customImageKeys: AnimationType[] = [
        'idle',
        'hit',
        'support',
        'defensive',
        'utility',
        'offensive',
        'aggressive',
        'craftingSupport',
        'craftingStabilize',
        'craftingRefine',
        'craftingFusion',
      ];
      for (const key of customImageKeys) {
        if (player.customImages[key] && player.customImages[key]!.startsWith('data:')) {
          if (window.myFS?.saveBase64AsCustomImage) {
            const fileName = await window.myFS.saveBase64AsCustomImage(player.customImages[key]!);
            if (fileName) {
              player.customImages[key] = fileName;
              madeChange = true;
              console.log(`Migrated customImages.${key} to file:`, fileName);
            }
          }
        }
      }
    }
  }

  // Also check newGame state (for character creation)
  if (state.newGame) {
    const newGame = state.newGame;

    // Migrate legacy customImagePath
    if (newGame.customImagePath && newGame.customImagePath.startsWith('data:')) {
      if (window.myFS?.saveBase64AsCustomImage) {
        const fileName = await window.myFS.saveBase64AsCustomImage(newGame.customImagePath);
        if (fileName) {
          newGame.customImagePath = fileName;
          madeChange = true;
          console.log('Migrated newGame customImagePath to file:', fileName);
        }
      }
    }

    // Migrate new customImages object
    if (newGame.customImages) {
      const newGameImageKeys: AnimationType[] = [
        'idle',
        'hit',
        'support',
        'defensive',
        'utility',
        'offensive',
        'aggressive',
        'craftingSupport',
        'craftingStabilize',
        'craftingRefine',
        'craftingFusion',
      ];
      for (const key of newGameImageKeys) {
        if (newGame.customImages[key] && newGame.customImages[key]!.startsWith('data:')) {
          if (window.myFS?.saveBase64AsCustomImage) {
            const fileName = await window.myFS.saveBase64AsCustomImage(newGame.customImages[key]!);
            if (fileName) {
              newGame.customImages[key] = fileName;
              madeChange = true;
              console.log(`Migrated newGame customImages.${key} to file:`, fileName);
            }
          }
        }
      }
    }
  }

  return madeChange;
};

export const fixMissingMineChambers = (fullState: RootState): boolean => {
  let madeChange = false;
  const mineSlice = fullState.mine;
  if (!mineSlice?.mines) return false;

  for (const [mineId, mineState] of Object.entries(mineSlice.mines)) {
    const config = getMineConfig(mineId);
    if (!config) continue;
    if (!mineState.tiles) continue;

    for (const tile of Object.values(mineState.tiles)) {
      // Vault identities are authored separately from random chamber pools.
      if (!tile.chambers || tile.vaultId) continue;
      for (const chamberPoint of tile.chambers) {
        const name = chamberPoint.chamber?.name;
        if (!name || name === 'locked' || name === 'Mine Entrance') continue;

        const realm = chamberPoint.chamber.realm;
        const progress = chamberPoint.chamber.realmProgress;
        const validChambers = config.chambers[realm]?.[progress];
        if (!validChambers || validChambers.length === 0) continue;

        if (validChambers.some((c) => c.name === name)) continue;

        // Veins (`kind: 'vein'`) live alongside the regular deposits in
        // the chamber pool because `injectVeins` appends them after the
        // fact. A previously reached chamber must never be replaced with
        // a vein - veins are a separate mechanic (the player installs an
        // extractor into them) and silently swapping a deposit for a
        // vein also drops its outgoing connection on the next render.
        // Mirror the `loadLockedChambers` filter and exclude veins from
        // the replacement pool so a missing chamber is always restored
        // to a non-vein definition.
        const replacements = validChambers.filter((c) => !c.isUnique && c.kind !== 'vein');
        const pool =
          replacements.length > 0 ? replacements : validChambers.filter((c) => c.kind !== 'vein');
        if (pool.length === 0) {
          // No non-vein chamber to fall back to; leave the chamber alone
          // rather than silently swapping it for a vein.
          continue;
        }
        const chosen = pool[Math.floor(Math.random() * pool.length)];
        chamberPoint.chamber.name = chosen.name;
        madeChange = true;
      }
    }
  }

  return madeChange;
};

/**
 * Repairs house rooms whose `name` no longer exists in the current `roomMap`.
 *
 * Pre-0.7.1 player saves can reference rooms that were since renamed or
 * removed (e.g. a Cultivation Chamber blueprint that was pulled from the
 * shop). The Cultivation Chamber screen tolerates a missing room at render
 * time, but every load also rehydrates the room's stored `name`, and the
 * empty slot could collide with other rooms of the same `kind` in
 * `EmptyRoomDialog` filtering. Stripping the entry puts the slot back into
 * the standard "Empty Room" state and unblocks the player from re-entering
 * the house. Runs unconditionally: it is a no-op on saves whose rooms all
 * still resolve.
 */
const fixInvalidHouseRooms = (fullState: RootState): boolean => {
  const locationSlice = fullState.location;
  if (!locationSlice?.locations) return false;

  let madeChange = false;

  for (const locationState of Object.values(locationSlice.locations)) {
    const houseState = locationState?.buildingState?.['house'] as
      { houseData?: { rooms?: (RoomDef | undefined)[] } } | undefined;
    const rooms = houseState?.houseData?.rooms;
    if (!rooms) continue;

    for (let i = 0; i < rooms.length; i++) {
      const room = rooms[i];
      if (room && !roomMap[room.name]) {
        rooms[i] = undefined;
        madeChange = true;
      }
    }
  }

  return madeChange;
};

const migrateNpcManualNames = (fullState: RootState): boolean => {
  const learnedNpcManuals = fullState.player.learnedNpcManuals;
  if (!learnedNpcManuals || learnedNpcManuals.length === 0) return false;

  let madeChange = false;

  for (const manual of learnedNpcManuals) {
    if (!manual.id) continue;

    // id format: "characterName|realm|realmProgress"
    const characterName = manual.id.split('|')[0];
    if (!characterName) continue;

    const character = characterMap[characterName];
    if (!character) continue;

    const englishName = `${character.name}'s Manual`;
    if (manual.name !== englishName || !manual.displayName) {
      // Fix the name to be the stable English key
      manual.name = englishName;
      // Set displayName as a translatable reference so it renders in the active language
      manual.displayName = tr("{characterName}'s Manual", {
        characterName: character.displayName ?? character.name,
      });
      madeChange = true;
    }

    if (manual.style) {
      const englishStyleName = `${character.name}'s Style`;
      if (manual.style.name !== englishStyleName || !manual.style.displayName) {
        manual.style.name = englishStyleName;
        manual.style.displayName = tr("{characterName}'s Style", {
          characterName: character.displayName ?? character.name,
        });
        madeChange = true;
      }
    }

    // Fix description: replace any previously-translated string with a proper tr() reference
    if (typeof manual.description === 'string') {
      if (character.manualDescription) {
        manual.description = tr(character.manualDescription);
      } else {
        manual.description = tr('A fighting style learned through sparring with {characterName}.', {
          characterName: character.displayName ?? character.name,
        });
      }
      madeChange = true;
    }
  }

  return madeChange;
};

/**
 * v0.6.59's toxicity refactor renamed the crafting Calming Mind pill and recipe
 * to include a realm-tier suffix, e.g. "Calming Mind Pill S" became
 * "Calming Mind Pill S (IV)". The refactor also dropped "Pill" from the base
 * variant's name. The in-code base name has since been corrected to include
 * "Pill" for consistency with the + / S variants and every other crafting pill.
 * This migration rewrites both the pre-refactor names and the buggy
 * refactor names on items, storage, recipes, and active player buffs so
 * existing players don't lose their CF calm-mind stock and recipe.
 */
const migrateCalmMindPillNames = (fullState: RootState): boolean => {
  const tier = realmToTier.coreFormation; // Only CF has a calm-mind recipe.
  const renames: Record<string, string> = {
    'Calming Mind Pill': `Calming Mind Pill (${tier})`,
    'Calming Mind Pill+': `Calming Mind Pill+ (${tier})`,
    'Calming Mind Pill S': `Calming Mind Pill S (${tier})`,
    'Calming Mind Pill Recipe': `Calming Mind Pill (${tier}) Recipe`,
    // The pre-fix in-code names (no "Pill") are present on active buffs from
    // saves touched by the buggy v0.6.59 refactor.
    [`Calming Mind (${tier})`]: `Calming Mind Pill (${tier})`,
    [`Calming Mind+ (${tier})`]: `Calming Mind Pill+ (${tier})`,
    [`Calming Mind S (${tier})`]: `Calming Mind Pill S (${tier})`,
  };

  let madeChange = false;

  const inventory = fullState.inventory;
  if (inventory) {
    for (const item of inventory.items ?? []) {
      if (item.name in renames) {
        item.name = renames[item.name];
        madeChange = true;
      }
    }
    for (const item of inventory.storage ?? []) {
      if (item.name in renames) {
        item.name = renames[item.name];
        madeChange = true;
      }
    }
    for (const recipe of inventory.recipes ?? []) {
      if (recipe.name in renames) {
        recipe.name = renames[recipe.name];
        madeChange = true;
      }
    }
  }

  const renameBuffs = (buffs: { name?: string }[] | undefined) => {
    if (!buffs) return;
    for (const buff of buffs) {
      if (buff.name && buff.name in renames) {
        buff.name = renames[buff.name];
        madeChange = true;
      }
    }
  };

  renameBuffs(fullState.player?.player?.monthBuffs);
  renameBuffs(fullState.combat?.playerState?.buffs);
  renameBuffs(fullState.crafting?.player?.buffs);
  renameBuffs(fullState.crafting?.player?.inactiveBuffs);

  return madeChange;
};

/**
 * Pre-v0.7.0 stored `state.mod.activeMods` as a flat `string[]` of mod ids.
 * The main-menu save card needs both the canonical id (the filename-based
 * `modName`) and the human-readable title so it can match a loaded mod by id
 * first and fall back to name. Wrap any legacy string entries into the new
 * `{ id, name }` shape; the name is empty for migrated entries since the
 * original save never persisted it. Runs unconditionally because the cost is
 * a single array allocation on already-migrated saves.
 */
const migrateActiveModsToObjects = (fullState: RootState): boolean => {
  const activeMods = fullState.mod?.activeMods;
  if (!Array.isArray(activeMods)) return false;

  let needsMigration = false;
  for (const entry of activeMods) {
    if (typeof entry === 'string') {
      needsMigration = true;
      break;
    }
  }
  if (!needsMigration) return false;

  fullState.mod.activeMods = activeMods.map((entry) =>
    typeof entry === 'string' ? { id: entry, name: '' } : entry,
  );
  return true;
};

/**
 * Ensures every triggered event that declares a `resetMonths` cooldown has a
 * matching entry in `state.calendar.resetFlags` when the player has already
 * triggered it.
 *
 * Background: when an event fires the engine writes two coupled pieces of
 * state. `gameData.flags['<event>Started'] = 1` to lock it out, and a
 * `{ flag, remaining }` entry in `calendar.resetFlags` whose `remaining`
 * decrements each month. When `remaining` hits 0 the Started flag is
 * cleared so the event can fire again.
 *
 * When a cooldown was *added* to an event in a later release, players whose
 * save was created before that change have a Started flag with no
 * corresponding resetFlag, so the event is permanently locked out. The
 * Compression Altar Informants at Shen Henda City and the Rogue Trade Hub
 * are the reported instance. This migration stamps the missing resetFlag
 * entries for any such save using the configured `resetMonths.min` so the
 * cooldown can actually expire.
 *
 * Idempotent: skips events that already have a resetFlag entry, and a no-op
 * for fresh saves or events that have never fired.
 */
const migrateMissingEventCooldowns = (fullState: RootState): boolean => {
  const flags = fullState.gameData?.flags;
  if (!flags) return false;
  if (!fullState.calendar?.resetFlags) return false;

  let madeChange = false;
  for (const event of triggeredEvents) {
    if (!event.resetMonths) continue;

    const startedFlag = event.name + 'Started';
    if (!flags[startedFlag]) continue;

    // Skip if a resetFlag already exists for this event. The save is
    // already counting down to the next opportunity.
    const existing = fullState.calendar.resetFlags.find((rf) => rf.flag === startedFlag);
    if (existing) continue;

    fullState.calendar.resetFlags = [
      ...fullState.calendar.resetFlags,
      { flag: startedFlag, remaining: event.resetMonths.min },
    ];
    madeChange = true;
  }

  return madeChange;
};

/** The tournament slice as it was stored before tournaments became config references. */
interface LegacyTournamentState {
  sourceStep?: { tournamentId?: string };
  participantPool?: unknown;
  participants?: EnemyEntity[];
  previousRounds?: { matches: LegacyTournamentMatch[] }[];
  currentRound?: { matches: LegacyTournamentMatch[] };
}

/** A match as it was stored: whole fighters in the slots rather than their ids. */
interface LegacyTournamentMatch {
  firstKey?: string;
  secondKey?: string;
  first?: { name?: string };
  second?: { name?: string };
}

/** A seed from the drawn fighters' names, so one save always migrates to one draw. */
const seedFromNames = (names: string[]): number => {
  let hash = 2166136261;
  for (const name of names) {
    for (let i = 0; i < name.length; i++) hash = Math.imul(hash ^ name.charCodeAt(i), 16777619);
  }
  return Math.abs(hash | 0);
};

/**
 * Fighter ids in a saved bracket come from the roster draw that existed when the save
 * was written. If that draw has since changed, keep the bracket's slot order and point
 * stale ids at the fighters in the current draw. This also handles saves that already
 * used tournament ids and seeds, which predate the embedded-step migration below.
 */
const remapStaleTournamentFighterKeys = (
  tournament: TournamentSliceState & LegacyTournamentState,
): boolean => {
  const entrants = tournamentEntrants(tournament);
  if (entrants.length === 0) return false;

  const previousRounds = tournament.previousRounds ?? [];
  const matches = [
    ...(previousRounds[0]?.matches ?? []),
    ...previousRounds.slice(1).flatMap((round) => round.matches),
    ...(tournament.currentRound?.matches ?? []),
    ...(tournament.thirdPlaceRound?.matches ?? []),
  ];
  const fighterKeys = Array.from(
    new Set(
      matches.flatMap((match) =>
        [match.firstKey, match.secondKey].filter((key): key is string => key !== undefined),
      ),
    ),
  );
  const currentFighterKeys = new Set(entrants.map((fighter) => fighter.name));
  const claimedKeys = new Set(fighterKeys.filter((key) => currentFighterKeys.has(key)));
  const replacements = new Map<string, string>();

  fighterKeys.forEach((key, index) => {
    if (currentFighterKeys.has(key)) return;

    const inSlot = entrants[index];
    const replacement =
      inSlot && !claimedKeys.has(inSlot.name)
        ? inSlot
        : entrants.find((fighter) => !claimedKeys.has(fighter.name));
    if (!replacement) return;

    replacements.set(key, replacement.name);
    claimedKeys.add(replacement.name);
  });

  if (replacements.size === 0) return false;

  for (const match of matches) {
    if (match.firstKey) match.firstKey = replacements.get(match.firstKey) ?? match.firstKey;
    if (match.secondKey) match.secondKey = replacements.get(match.secondKey) ?? match.secondKey;
  }

  const rekey = <T>(record: Record<string, T> | undefined): Record<string, T> | undefined => {
    if (!record) return record;
    const moved: Record<string, T> = {};
    for (const [key, value] of Object.entries(record)) moved[replacements.get(key) ?? key] = value;
    return moved;
  };
  tournament.fighterHealth = rekey(tournament.fighterHealth);
  tournament.tournamentBuffs = rekey(tournament.tournamentBuffs);
  if (tournament.craftChallenge) {
    tournament.craftChallenge.opponentKey =
      replacements.get(tournament.craftChallenge.opponentKey) ??
      tournament.craftChallenge.opponentKey;
  }

  return true;
};

/**
 * Converts a tournament that was already under way when the save was written.
 *
 * A tournament used to carry its whole configuration and its whole field in redux:
 * the event step it came from, the candidate pool, the 63 drawn fighters, and a copy
 * of each fighter inside every match they stood in. It now carries the config's id
 * and a seed, and its entrants are drawn from those when anything asks for them.
 *
 * The old draw was unseeded and cannot be reproduced, so this seeds a fresh one and
 * moves the bracket onto it: entrant N of the old draw becomes entrant N of the new
 * one, everywhere that fighter is named. The player keeps their run, their round,
 * their health and their boosts; the faces in the other slots change, which is the
 * price of not carrying the old field around forever.
 */
export const migrateTournamentToConfigReference = (fullState: RootState): boolean => {
  const tournament = fullState.tournament as
    (typeof fullState.tournament & LegacyTournamentState) | undefined;
  if (!tournament) return false;
  clearTournamentEntrants();
  if (tournament.sourceStep === undefined) {
    if (!tournament.tournamentId || tournament.seed === undefined) return false;
    return remapStaleTournamentFighterKeys(tournament);
  }

  const drawn = tournament.participants ?? [];
  const config = tournamentConfig(tournament.sourceStep.tournamentId ?? '');

  const clearLegacy = (): void => {
    delete tournament.sourceStep;
    delete tournament.participantPool;
    delete tournament.participants;
  };

  // A tournament this build no longer declares cannot be run at all, so the bracket
  // goes rather than leaving the player on one that can never resolve.
  if (!config) {
    tournament.tournamentId = undefined;
    tournament.seed = undefined;
    tournament.currentRound = undefined;
    tournament.previousRounds = undefined;
    tournament.fighterHealth = undefined;
    tournament.tournamentBuffs = undefined;
    clearLegacy();
    return true;
  }

  // The cast entered by name is recovered from the old field: those fighters were
  // built from live game state and are not part of any draw.
  const cast = new Set((config.participantCharacters ?? []).map((p) => p.character));
  tournament.characterFighters = drawn.filter((fighter) => cast.has(fighter.name));

  tournament.tournamentId = config.id;
  tournament.seed = seedFromNames(drawn.map((fighter) => fighter.name));

  const entrants = tournamentEntrants(tournament);

  // Slot for slot: the fighter who stood in each place is replaced by whoever the
  // new draw put there. A short new draw cannot cover the old bracket, so that one
  // starts again rather than resolving matches whose fighters do not exist.
  const idByOldName = new Map<string, string>();
  if (entrants.length >= drawn.length) {
    drawn.forEach((fighter, index) => idByOldName.set(fighter.name, entrants[index].name));
  }

  if (drawn.length === 0 || idByOldName.size === 0) {
    tournament.previousRounds = [];
    tournament.currentRound = undefined;
    tournament.fighterHealth = {};
    tournament.tournamentBuffs = {};
    clearLegacy();
    return true;
  }

  const remap = (key: string | undefined): string | undefined =>
    key === undefined ? undefined : (idByOldName.get(key) ?? key);

  const convert = (match: LegacyTournamentMatch): void => {
    match.firstKey = remap(match.firstKey ?? match.first?.name);
    match.secondKey = remap(match.secondKey ?? match.second?.name);
    delete match.first;
    delete match.second;
  };
  for (const round of tournament.previousRounds ?? []) round.matches.forEach(convert);
  tournament.currentRound?.matches.forEach(convert);

  // Health and boosts are keyed by fighter, so they move with them. The player's own
  // key is not a fighter id and passes through untouched.
  const rekey = <T>(record: Record<string, T> | undefined): Record<string, T> | undefined => {
    if (!record) return record;
    const moved: Record<string, T> = {};
    for (const [key, value] of Object.entries(record)) moved[remap(key) ?? key] = value;
    return moved;
  };
  tournament.fighterHealth = rekey(tournament.fighterHealth);
  tournament.tournamentBuffs = rekey(tournament.tournamentBuffs);

  clearLegacy();
  remapStaleTournamentFighterKeys(tournament);
  return true;
};

/** Reopen a promotion entry if an earlier invalid bracket was cleared before it resolved. */
export const restoreOrphanedSectPromotionTournament = (fullState: RootState): boolean => {
  if (fullState.tournament.tournamentId !== undefined) return false;

  const stackIndex = fullState.gameEvent.eventStepStack.length - 1;
  const eventStack = fullState.gameEvent.eventStepStack[stackIndex];
  const stepIndex = fullState.gameEvent.indexStack[stackIndex];
  const currentStep = eventStack?.[stepIndex];
  if (currentStep?.kind !== 'tournament') return false;

  const rule = getSectPromotionRuleByTournamentId(currentStep.tournamentId);
  if (!rule) return false;

  const entryFlag = `sectPromotionEntered_${rule.from}`;
  const previousStep = eventStack?.[stepIndex - 1];
  const activeEvent = fullState.gameEvent.gameEvent;
  const refreshedEvent = createSectPromotionEvent(rule).event;
  if (!refreshedEvent) return false;
  const entryChoiceIndex = refreshedEvent.steps.findIndex(
    (step) =>
      step.kind === 'choice' &&
      step.choices.some((choice) =>
        choice.children.some(
          (child) => child.kind === 'tournament' && child.tournamentId === currentStep.tournamentId,
        ),
      ),
  );
  const card = fullState.sect.promotionTournaments?.find(
    (candidate) => candidate.ruleId === rule.id && candidate.year === fullState.calendar.year,
  );
  if (
    previousStep?.kind !== 'flag' ||
    previousStep.flag !== entryFlag ||
    !activeEvent ||
    entryChoiceIndex < 0 ||
    !card?.startedAt ||
    card.resolvedAt
  ) {
    return false;
  }

  // The entry's flag and bracket were already consumed, but the run itself is gone.
  // Refresh the event definition and return to registration so a fresh bracket can start.
  card.startedAt = undefined;
  delete fullState.gameData.flags[entryFlag];
  fullState.gameEvent.gameEvent = { ...activeEvent, ...refreshedEvent };
  fullState.gameEvent.eventStepStack = [refreshedEvent.steps];
  fullState.gameEvent.indexStack = [entryChoiceIndex];
  fullState.gameEvent.textHistory.pop();
  return true;
};

/**
 * Assigns a harmony augment to any pre-rework item that has quality or hidden
 * potential but no augment yet (crafted/dropped under the old system where
 * harmony was implicit). The harmony is rolled from the item's `dropHarmonies`
 * (or the full set); there is no default harmony. Covers inventory, storage and
 * every equipped slot. Runs unconditionally: a no-op once every item has one.
 */
const migrateHarmonyAugments = (fullState: RootState): boolean => {
  let madeChange = false;

  const assign = (
    item:
      | {
          name: string;
          qualityTier?: number;
          hiddenPotential?: number;
          harmonyAugment?: HarmonyAugment;
        }
      | undefined,
  ) => {
    if (!item || item.harmonyAugment) return;
    if (!item.qualityTier && !item.hiddenPotential) return;
    const template = itemMap[item.name];
    if (!template) return;
    item.harmonyAugment = { type: rollDropHarmony(template), quality: item.qualityTier ?? 0 };
    madeChange = true;
  };

  const inventory = fullState.inventory;
  if (inventory) {
    inventory.items?.forEach(assign);
    inventory.storage?.forEach(assign);
  }

  const player = fullState.player?.player;
  if (player) {
    assign(player.clothing);
    assign(player.cauldron);
    assign(player.flame);
    assign(player.mount);
    player.talismans?.forEach(assign);
    player.artefacts?.forEach(assign);
  }

  return madeChange;
};

/**
 * Restores the minimum hidden potential on owned equipment that has a defined
 * upgrade floor. Existing quality counts toward that floor, so saves only gain
 * the missing remainder. Runs unconditionally and is a no-op once each item
 * meets its template's minimum potential.
 */
const migrateMinimumHiddenPotential = (fullState: RootState): boolean => {
  let madeChange = false;

  const applyMinimum = (
    item:
      | {
          name: string;
          hiddenPotential?: number;
          harmonyAugment?: HarmonyAugment;
          qualityTier?: number;
        }
      | undefined,
  ) => {
    if (!item) return;

    const minimumPotential = itemMap[item.name]?.minimumPotential;
    if (minimumPotential === undefined) return;

    const quality = item.harmonyAugment?.quality ?? item.qualityTier ?? 0;
    const minimumHiddenPotential = Math.max(0, minimumPotential - quality);
    if ((item.hiddenPotential ?? 0) < minimumHiddenPotential) {
      item.hiddenPotential = minimumHiddenPotential;
      madeChange = true;
    }
  };

  fullState.inventory?.items?.forEach(applyMinimum);

  const player = fullState.player?.player;
  if (player) {
    applyMinimum(player.clothing);
    applyMinimum(player.cauldron);
    applyMinimum(player.flame);
    applyMinimum(player.mount);
    player.talismans?.forEach(applyMinimum);
    player.artefacts?.forEach(applyMinimum);
  }

  return madeChange;
};

/**
 * Collapses duplicate inventory and storage entries that share the same identity
 * key into a single stack. A timing bug in the add reducers used to key dropped
 * items before their harmony augment was resolved, so two identical augmented
 * items were pushed as separate stacks instead of merging. This repairs the
 * historical duplicates and, being unconditional, keeps any future stragglers
 * cleaned up. Must run after `migrateHarmonyAugments` so every item's augment is
 * resolved before keys are compared. A no-op once every key is unique.
 */
const collapseInventoryStacks = (fullState: RootState): boolean => {
  const inventory = fullState.inventory;
  if (!inventory) return false;

  const collapse = (items: InventoryItemState[] | undefined): InventoryItemState[] | null => {
    if (!items || items.length === 0) return null;

    const byKey = new Map<string, InventoryItemState>();
    let changed = false;
    for (const item of items) {
      const key = getItemKey(item);
      const existing = byKey.get(key);
      if (existing) {
        existing.stacks += item.stacks;
        changed = true;
      } else {
        byKey.set(key, item);
      }
    }
    return changed ? Array.from(byKey.values()) : null;
  };

  let madeChange = false;

  const collapsedItems = collapse(inventory.items);
  if (collapsedItems) {
    inventory.items = collapsedItems;
    madeChange = true;
  }

  const collapsedStorage = collapse(inventory.storage);
  if (collapsedStorage) {
    inventory.storage = collapsedStorage;
    madeChange = true;
  }

  return madeChange;
};

/**
 * Retroactively repairs pillars broken by the Pillar Expansion Pill `bonusTiles`
 * bug (issue #7980).
 *
 * The consume handler read `flags['bonusTiles']` with no default, so a player's
 * first-ever pill computed `undefined + 1 = NaN` and poisoned the flag forever.
 * Because NaN is falsy, `isPillarAtMaxSize` treated the bonus as 0, so the pills
 * never raised the pillar's max size. The player stayed capped at the natural
 * ~100-tile ceiling despite spending pills (and their max-of-5 budget).
 *
 * This migration credits every consumed Pillar Expansion Pill back into
 * `bonusTiles` (capped at 10, the pillar's hard ceiling) so the ceiling reflects
 * the tiles the player paid for. When the pillar has already been initialised it
 * also tops up the placeable `tilePool` by the provably-missing amount, using a
 * conservative floor (`initialGrid.length + bonusTiles`) that assumes zero
 * qi-bought expansions so it can never over-grant. Both steps are idempotent:
 * once `bonusTiles` matches the pill count and the pool floor is met this is a
 * no-op, so it is safe to run on every load.
 */
export const migratePillarExpansionPillTiles = (fullState: RootState): boolean => {
  const flags = fullState.gameData?.flags;
  if (!flags) return false;

  const consumeFlag = flag(pillarTilePill.name) + 'consumed';
  const consumedRaw = flags[consumeFlag];
  if (consumedRaw == null || isNaN(consumedRaw) || consumedRaw <= 0) {
    return false;
  }

  const CAP = 10;
  // Every pill grants exactly one bonus tile, so a healthy save always has
  // `bonusTiles >= min(CAP, pillsConsumed)`; events only ever push it higher.
  const pillCredit = Math.min(CAP, consumedRaw);

  const currentBonusRaw = flags['bonusTiles'];
  const currentBonusValid = currentBonusRaw != null && !isNaN(currentBonusRaw);
  const currentBonus = currentBonusValid ? currentBonusRaw : 0;

  const targetBonus = Math.min(CAP, Math.max(currentBonus, pillCredit));

  let madeChange = false;

  if (!currentBonusValid || currentBonusRaw !== targetBonus) {
    fullState.gameData.flags = { ...flags };
    fullState.gameData.flags['bonusTiles'] = targetBonus;
    madeChange = true;
  }

  // Top up the placeable pool only when the pillar exists and has been built
  // out (grid at least the base size). For an uninitialised or malformed pillar
  // the base grid is not laid down yet, so the floor below would count phantom
  // base tiles. PillarGridScreen seeds those on first open instead.
  const pillar = fullState.breakthrough?.pillarCreation;
  if (
    pillar &&
    pillar.expansionQiSpent === undefined &&
    Array.isArray(pillar.grid) &&
    pillar.grid.length >= initialGrid.length
  ) {
    const currentPool = pillar.tilePool ?? 0;
    // Healthy floor: grid + pool covers the base grid plus every bonus tile.
    const deficit = initialGrid.length + targetBonus - (pillar.grid.length + currentPool);
    if (deficit > 0) {
      pillar.tilePool = currentPool + deficit;
      madeChange = true;
    }
  }

  return madeChange;
};

/**
 * Mark Footsteps IV as already offered for saves that already contain the quest.
 * The marker was introduced after the quest, so existing players need it
 * backfilled or they would be selected by the missing-quest recovery dialogue.
 * This is idempotent and deliberately leaves saves without the quest untouched.
 */
export const migrateWastelandIngotQuestOffer = (fullState: RootState): boolean => {
  const flags = fullState.gameData?.flags;
  const hasQuest = fullState.quests?.quests.some(
    (quest) => quest.name === forgelordsWorkshopQuest4.name,
  );

  if (!flags || !hasQuest || flags[wastelandIngotQuestOffered]) {
    return false;
  }

  fullState.gameData.flags = { ...flags, [wastelandIngotQuestOffered]: 1 };
  return true;
};

// The Mystical Region prerequisite was inserted before the original tomb objective.
const migrateUnseenCalamitySteps = (state: RootState): boolean => {
  if (state.gameData.flags[unseenCalamityStepsVersion]) return false;
  const quest = state.quests?.quests.find((entry) => entry.name === unseenCalamity.name);
  if (!quest) return false;

  const shiftIndex = (index: number) => (index >= 3 ? index + 1 : index);
  quest.completed = quest.completed.map(shiftIndex);
  quest.seenUpTo = shiftIndex(quest.seenUpTo);
  for (const event of [state.gameEvent, state.battles?.eventStateSnapshot]) {
    const source = event?.sourceQuest;
    if (source?.name === quest.name) source.index = shiftIndex(source.index);
  }
  state.gameData.flags[unseenCalamityStepsVersion] = 1;
  return true;
};

/**
 * Restore the Eighth Mountain unlock for saves with an active vault combat
 * mission. Accept All previously accepted these missions without applying the
 * unlock flag that individual acceptance sets.
 */
const migrateEighthMountainUnlockForActiveSlipMission = (fullState: RootState): boolean => {
  const flags = fullState.gameData?.flags;
  if (!flags || flags[eighthMountainUnlocked]) return false;

  const slipMissionNames = new Set(slipCombatMissions.map((quest) => quest.name));
  const hasActiveSlipMission = fullState.quests?.quests.some((quest) =>
    slipMissionNames.has(quest.name),
  );
  if (!hasActiveSlipMission) return false;

  fullState.gameData.flags = { ...flags, [eighthMountainUnlocked]: 1 };
  return true;
};

const legacyNineFatesFlameCritChanceEqn = 'max(0, successChanceBonus - 100)';
const currentNineFatesFlameCritChanceEqn = 'max(0, successChanceBonus * 100 - 100)';

/** Refreshes the stored equation on active/equipped Nine Fates Flame buffs in older saves. */
export const migrateNineFatesFlameBuff = (buff: CraftingBuff): boolean => {
  if (
    ![nineFatesFlameIV.name, nineFatesFlameV.name, nineFatesFlameVI.name].includes(buff.name) ||
    buff.stats?.critchance?.eqn !== legacyNineFatesFlameCritChanceEqn
  ) {
    return false;
  }

  buff.stats.critchance.eqn = currentNineFatesFlameCritChanceEqn;
  return true;
};

export const migrateVersion = async (
  state: RootState,
  version: string,
): Promise<RootState | undefined> => {
  const newState = cloneDeep(state);
  // Strip any build suffix (e.g. '-patreon', '-nightly') for comparison purposes
  const normalizedCurrentVersion = normalizeVersion(version);

  let madeChange = false;
  const lanternheartFlameOldKeys = migrateLanternheartFlames(newState);
  if (lanternheartFlameOldKeys) madeChange = true;

  // Older saves used `first` for the opener stance rule. Convert it in every
  // stored player/figment style so current stance selection and combat read it.
  if (migrateLegacyStanceRules(newState)) madeChange = true;

  if (
    !newState.version?.version ||
    compare(normalizeVersion(newState.version.version), '0.2.0', '<')
  ) {
    migrateV0_2_0(newState);

    madeChange = true;
    newState.version = {
      version: '0.2.0',
    };
  }

  if (
    !newState.version?.version ||
    compare(normalizeVersion(newState.version.version), '0.3.2', '<')
  ) {
    migrateV0_3_2(newState);

    madeChange = true;
    newState.version = {
      version: '0.3.2',
    };
  }

  if (
    !newState.version?.version ||
    compare(normalizeVersion(newState.version.version), '0.4.5', '<')
  ) {
    migrateV0_4_5(newState);

    madeChange = true;
    newState.version = {
      version: '0.4.5',
    };
  }

  if (
    !newState.version?.version ||
    compare(normalizeVersion(newState.version.version), '0.5.2', '<')
  ) {
    migrateV0_5_2(newState);

    madeChange = true;
    newState.version = {
      version: '0.5.2',
    };
  }

  if (
    !newState.version?.version ||
    compare(normalizeVersion(newState.version.version), '0.5.26', '<')
  ) {
    migrateV0_5_26(newState);

    madeChange = true;
    newState.version = {
      version: '0.5.26',
    };
  }

  if (
    !newState.version?.version ||
    compare(normalizeVersion(newState.version.version), '0.6.3', '<')
  ) {
    migrateV0_6_3(newState);

    madeChange = true;
    newState.version = {
      version: '0.6.3',
    };
  }

  if (
    !newState.version?.version ||
    compare(normalizeVersion(newState.version.version), '0.6.45', '<')
  ) {
    migrateV0_6_45(newState);

    madeChange = true;
    newState.version = {
      version: '0.6.45',
    };
  }

  if (
    !newState.version?.version ||
    compare(normalizeVersion(newState.version.version), '0.6.57', '<')
  ) {
    migrateV0_6_57(newState);

    madeChange = true;
    newState.version = {
      version: '0.6.57',
    };
  }

  if (migrateCraftingCostStats(newState)) madeChange = true;

  let neededFix = removeNamelessItems(newState);
  if (neededFix) {
    madeChange = true;
  }

  // Active crafts persist copies of equipped buffs, so update both the live buff
  // and equipment snapshot when correcting the Nine Fates Flame equation.
  neededFix = false;
  for (const buff of newState.crafting?.player?.buffs ?? []) {
    neededFix = migrateNineFatesFlameBuff(buff) || neededFix;
  }
  for (const equipment of newState.crafting?.player?.equipment ?? []) {
    for (const entry of equipment.buffs ?? []) {
      neededFix = migrateNineFatesFlameBuff(entry.buff) || neededFix;
    }
  }
  if (neededFix) {
    madeChange = true;
  }

  neededFix = fixInvalidEquipment(newState);
  if (neededFix) {
    madeChange = true;
  }

  neededFix = fixNan(newState);
  if (neededFix) {
    madeChange = true;
  }

  // Roll a harmony augment onto pre-rework items that have quality/potential but
  // no augment. No default harmony: each is rolled from its valid set.
  neededFix = migrateHarmonyAugments(newState);
  if (neededFix) {
    madeChange = true;
  }

  neededFix = migrateMinimumHiddenPotential(newState);
  if (neededFix) {
    madeChange = true;
  }

  // Merge duplicate inventory/storage stacks that share an identity key. Repairs
  // saves where identical augmented items failed to stack under the old
  // add-before-resolve bug. Runs after augments are resolved so keys are final.
  madeChange = migrateFormlessItems(newState) || madeChange;
  neededFix = collapseInventoryStacks(newState);
  if (neededFix) {
    madeChange = true;
  }

  // Ensure the Wait action is always present in craftingTechniques
  if (!newState.player.player.craftingTechniques.find((e) => e.technique === 'Wait')) {
    newState.player.player.craftingTechniques = [
      { technique: 'Wait' },
      ...newState.player.player.craftingTechniques,
    ];
    madeChange = true;
  }

  // Get the current path for resources in app.asar
  neededFix = fixImagePaths(newState);
  if (neededFix) {
    madeChange = true;
  }

  neededFix = fixTutorials(newState);
  if (neededFix) {
    madeChange = true;
  }

  neededFix = migrateMapEventsToIds(newState);
  if (neededFix) {
    madeChange = true;
  }

  // Convert a tournament left running in an older save to the config reference the
  // slice now holds. No-op for every save with no tournament under way.
  neededFix = migrateTournamentToConfigReference(newState);
  if (neededFix) {
    madeChange = true;
  }

  neededFix = restoreOrphanedSectPromotionTournament(newState);
  if (neededFix) {
    madeChange = true;
  }

  const contestRecipe = newState.crafting?.recipe;
  const challenge = newState.tournament?.craftChallenge;
  if (challenge && contestRecipe?.tournamentPill && contestRecipe.customThreshold) {
    const required = starsToBeat(challenge.opponent);
    if (contestRecipe.customThreshold.threshold !== required) {
      contestRecipe.customThreshold.threshold = required;
      madeChange = true;
    }
  }

  for (const [mineId, mine] of Object.entries(newState.mine?.mines ?? {})) {
    const config = getMineConfig(mineId);
    if (config)
      madeChange =
        migrateMineStoryVaults(mine, config) || madeChange;
  }

  neededFix = fixMissingMineChambers(newState);
  if (neededFix) {
    madeChange = true;
  }

  // Strip house room entries that no longer resolve in `roomMap` (e.g. a
  // Cultivation Chamber that was removed in 0.7.1). The render path skips
  // missing rooms, but downstream filters in the empty-room dialog treat
  // them as duplicates by `kind`, and re-entering the house while the slot
  // is unresolved traps the player in a fatal-error loop on load. Runs
  // unconditionally: a no-op on saves whose rooms all still resolve.
  neededFix = fixInvalidHouseRooms(newState);
  if (neededFix) {
    madeChange = true;
  }

  // Migrate NPC manual names from translated strings to English keys with Translatable displayNames
  neededFix = migrateNpcManualNames(newState);
  if (neededFix) {
    madeChange = true;
  }

  // Migrate custom images from base64 to file paths
  neededFix = await migrateCustomImages(newState);
  if (neededFix) {
    madeChange = true;
  }

  // Rename pre-toxicity-refactor and buggy v0.6.59 calm-mind pill and recipe
  // names on existing player saves. Runs unconditionally (not version-gated):
  // it is a no-op once the player's save has the corrected names.
  neededFix = migrateCalmMindPillNames(newState);
  if (neededFix) {
    madeChange = true;
  }

  // Wrap legacy `state.mod.activeMods: string[]` entries into the new
  // `{ id, name }` shape introduced in v0.7.0. Runs unconditionally, but the
  // helper short-circuits cheaply on already-migrated saves.
  neededFix = migrateActiveModsToObjects(newState);
  if (neededFix) {
    madeChange = true;
  }

  // Stamp `calendar.resetFlags` entries for any event that gained a
  // `resetMonths` cooldown after the save was created. Without these entries
  // the matching `<event>Started` flag never clears and the event stays
  // permanently locked out. Runs unconditionally and is a no-op for fresh
  // saves or events that have never fired.
  neededFix = migrateMissingEventCooldowns(newState);
  if (neededFix) {
    madeChange = true;
  }

  // Recover the First Elder story marker for older saves that completed the
  // quest conversation and cleared its one-time flag after hearing the story.
  neededFix = migrateFirstElderMakerStoryHeard(newState);
  if (neededFix) {
    madeChange = true;
  }

  // Credit consumed Pillar Expansion Pills that were lost to the `bonusTiles`
  // NaN bug so the pillar ceiling reflects the pills the player paid for
  // (issue #7980). Runs unconditionally and is a no-op once reconciled.
  neededFix = migratePillarExpansionPillTiles(newState);
  if (neededFix) {
    madeChange = true;
  }

  const pillar = newState.breakthrough?.pillarCreation;
  if (pillar && migratePillarTilePool(pillar, newState.gameData.flags)) {
    madeChange = true;
  }

  // Backfill the Footsteps IV offer marker for existing saves that already
  // contain the quest, so only genuinely missing quests use recovery.
  neededFix = migrateWastelandIngotQuestOffer(newState);
  if (neededFix) {
    madeChange = true;
  }

  // Restore the map unlock on saves with active vault combat missions, which
  // may have been accepted through Accept All without setting the unlock flag.
  neededFix = migrateEighthMountainUnlockForActiveSlipMission(newState);
  if (neededFix) {
    madeChange = true;
  }

  if (!newState.gameData.flags) {
    newState.gameData.flags = {};
    madeChange = true;
  }

  madeChange = migrateUnseenCalamitySteps(newState) || madeChange;

  neededFix = migrateProtectedItemFavorites(newState);
  if (neededFix) {
    madeChange = true;
  }

  neededFix = migrateNorthernWastesUnlocks(
    newState.gameData.flags,
    newState.location.visited,
    Object.keys(newState.location.locations ?? {}),
  );
  if (neededFix) {
    madeChange = true;
  }

  madeChange =
    migrateCraftingMissionsToMissionHall(newState.location, newState.screen) || madeChange;
  madeChange = migrateSectMissionHall(newState.location, newState.screen) || madeChange;
  madeChange = migrateSectDiscipleRoom(newState.location, newState.house) || madeChange;

  if (lanternheartFlameOldKeys) {
    remapLanternheartFlameFavoriteKeys(newState, lanternheartFlameOldKeys);
  }

  if (compare(normalizeVersion(newState.version.version), normalizedCurrentVersion, '<')) {
    madeChange = true;
    newState.version.version = version;
  }

  madeChange = migrateVitalityHealth(newState) || madeChange;
  // Keep the original progress flags for eligibility, but use migrated character data.
  const restarted = restartLegacyOpening(newState, version, state);
  if (restarted) return restarted;

  madeChange = migrateLegacyTutorial(newState) || madeChange;

  // Tidao's older tutorial handout omitted the Earthwood Nectar recipe before
  // Body Forging was introduced. Restore it for completed tutorials without
  // resetting progress on saves that already know it.
  if (
    state.gameData.flags?.[tutorialComplete] &&
    !newState.inventory.recipes.some((recipe) => recipe.name === earthwoodNectarRecipe.name)
  ) {
    newState.inventory.recipes.push({
      name: earthwoodNectarRecipe.name,
      basicCount: 0,
      perfectCount: 0,
      sublimeCount: 0,
      basicDone: false,
      perfectDone: false,
      sublimeDone: false,
    });
    madeChange = true;
  }

  if (madeChange) {
    return newState;
  }

  return undefined;
};
