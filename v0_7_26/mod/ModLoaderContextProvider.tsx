/// <reference path="../types/electron.d.ts" />
import { calculateOvercrit } from '../util/crit';
import { physicalStatDefinitions } from '../data/physicalStats';
import { addAwakening, overrideForging } from './physicalStatHelpers';
import React, { PropsWithChildren, useState, useEffect, useMemo, useContext } from 'react';
import {
  ModLoaderContext,
  ModLoaderContextProps,
  LoadedModEntry,
  ModLogEntry,
  FailedModEntry,
} from './ModLoaderContext';
import { ModAPI, ModMetadata, ModScreenConfig, PlayerSprite } from '../types/mod';
import type { RootState } from '../types/reduxState';
import { AppVersionContext } from '../components/contexts/appVersion/AppVersionContext';
import { compare } from 'compare-versions';
import { normalizeVersion } from '../util/versionMigrator';
import { items, itemMap } from '../data/items/items';
import { forgedStats } from '../data/thresholdEffects/forgedStats';
import { registerCraftingRecipe, unregisterCraftingRecipe } from '../util/craftingRecipeRegistry';
import { modHooksRegistry } from './modHooks';
import { modUIRegistry } from './modUIRegistry';
import { subscribeToStore, getStoreSnapshot } from './modStoreRegistry';
import {
  assertCanRegisterBreakthroughForRealm,
  ensureBreakthroughProgress,
} from './breakthroughRegistration';
import {
  getModCombatState,
  getCurrentCombatLog,
  setCombatState,
  isInCombat,
} from './combatStateRegistry';
import {
  Item,
  Character,
  Realm,
  Breakthrough,
  CalendarEvent,
  CraftingTechnique,
  Destiny,
  TriggeredEvent,
  Crop,
  GameLocation,
  RealmProgress,
  MineChamber,
  MineConfig,
  Quest,
  Technique,
  ReputationTier,
  RecipeItem,
  Background,
  ConditionalLink,
  ExplorationLink,
  LocationBuilding,
  LocationEnemy,
  LocationEvent,
  LocationMapEvent,
  SectMission,
  CraftingMission,
  Enchantment,
  HarmonyTypeConfig,
  RecipeHarmonyType,
  ManualItem,
  CondensationArtItem,
  Request,
  RequestBoardBuilding,
  Rarity,
  TechniqueItem,
  CombatLogEntry,
  CurrentCombatState,
  CombatEntity,
  StartingTreasure,
} from '../types';
import type { ExpeditionTiles } from '../types/expedition';
import { characterMap } from '../data/characters/characters';
import { breakthroughMap } from '../data/breakthroughs/breakthroughs';
import { createCondensationBreakthrough } from '../data/breakthroughs/qiCondensation';
import { condensationArts } from '../data/items/condensationArt/condensationArts';
import { calendar } from '../data/calendar/calendar';
import { craftingTechniqueMap, craftingTechniques } from '../data/crafting/allActions';
import { destinies, destiniesMap } from '../data/destinies/destinies';
import { triggeredEvents, tutorialTriggers } from '../data/events/triggeredEvents';
import { crops } from '../data/crops/crops';
import {
  alternativeStarts,
  alternativeStartMap,
} from '../data/alternativeStarts/alternativeStarts';
import { newGameTutorials } from '../data/tutorial/tutorials';
import { AlternativeStart } from '../types/alternativeStart';
import { locationMap, locations, registerRootLocation } from '../data/locations/locations';
import {
  getLocationAltarReward,
  isRegisteredAltarLocation,
  rebuildAltarRewards,
} from '../data/locations/altarRewardRegistry';
import { getCoreFormationAltarStats } from '../util/getCoreFormationAltarStats';
import { manuals, manualsMap } from '../data/manuals/manuals';
import { mineConfigs } from '../data/mine/mineConfigs';
import { questMap, quests } from '../data/quests/quests';
import { techniqueMap, techniques } from '../data/techniques/techniques';
import { combatVfx, registerCombatVfx } from '../data/vfx/vfx';
import {
  bloodCorruption,
  bloodReinforcement,
  bloodReservoir,
  lifeforceCorruption,
} from '../data/techniques/blood/blood';
import {
  fatalFlora,
  fatalFloraIron,
  fatalFloraRadiant,
  fatalFloraRazor,
  fatalFloraToxic,
  fatalFloraWithering,
  fragrantBlossom,
  ironBlossom,
  radiantBlossom,
  razorBlossom,
  rot,
  toxicBlossom,
  witheringBlossom,
} from '../data/techniques/blossom/blossom';
import {
  lunarAttunement,
  moonchill,
  moonlight,
  moonScorched,
  solarAttunement,
  sunfury,
  sunlight,
} from '../data/techniques/celestial/celestial';
import {
  blizzardAspect,
  clouds,
  galeAspect,
  mistAspect,
  monsoonAspect,
  thunderAspect,
} from '../data/techniques/cloud/cloud';
import { flow } from '../data/techniques/fist/flow';
import { deadlyFocus } from '../data/techniques/fist/deadlyFocus';
import { rippleForce } from '../data/techniques/fist/rippleForce';
import { transcendentFocus } from '../data/techniques/fist/transcendentFocus';
import { magnetizedMetal, metalFragment, metalShard } from '../data/techniques/weapon/weapon';
import { getAllBuffs } from '../util/getAllBuffs';

import { Box, Typography } from '@mui/material';
import { auctionItemPool } from '../data/auction/itemPool';
import { sectRecipeHall } from '../data/locations/sect/sectRecipeHall';
import { tilesByExpeditionMap } from '../data/locations/expeditions/tilesByExpedition';
import { sectFavourExchange } from '../data/locations/sect/sectFavourExchange';
import {
  backgroundMap,
  backgrounds,
  startingTreasures,
  registerStartingTreasure,
} from '../data/newGame';
import { childBackgrounds } from '../data/childBackgrounds';
import { childhoodGlyphs } from '../components/game/ChildhoodGlyphs';
import { researchableMap } from '../data/items/researchable';
import { alpha, alphaPlus } from '../util/alphaBuff';
import { createCombatEvent } from '../util/createCombatEvent';
import {
  createCullingMission,
  createCollectionMission,
  createDeliveryMission,
  createDeliveryQuest,
  createFetchQuest,
  createCraftingMission,
} from '../util/missionHallHelpers';
import { createHuntQuest, createPackQuest } from '../util/combatQuestHelpers';
import { createQuestionAnswerList } from '../util/createQuestionAnswerList';
import {
  getExpectedPower,
  getExpectedDefense,
  getExpectedToxicity,
  getExpectedPool,
  getExpectedIntensity,
  getExpectedControl,
  getExpectedArtefactPower,
  getClothingDefense,
} from '../util/entityUtils';
import { getBreakthroughCharisma } from '../util/getBreakthroughCharisma';
import { getClothingCharisma } from '../util/getClothingCharisma';
import { getRealmQi, getBreakthroughQi, getMaxQi } from '../util/getMaxQi';
import { getNumericReward } from '../util/getNumericReward';
import { musicMap } from '../data/audio/music';
import { soundEffectMap } from '../data/audio/soundEffects';
import { guildMap } from '../data/guilds/guilds';
import { craftingConditions } from '../data/crafting/conditions';
import { steamService } from '../util/steamAPI';
import type { WorkshopSubscription } from '../util/steamAPI';
import { bloodEcho } from '../data/techniques/blood/bloodEcho';
import { goldenAura } from '../data/techniques/fist/goldenAura';
import { dualCultivationTechniques } from '../data/dualCultivation/dualCultivationTechniques';
import { enchantmentMap, enchantments } from '../data/enchantment/enchantments';
import { fallenStars } from '../data/fallenStar/fallenStar';
import { registerRoom, rooms } from '../data/house/rooms';
import { uncutStones } from '../data/items/uncutStones';
import { blessings } from '../data/mysticalRegion/blessings/blessings';
import {
  mysticalRegionDefinitionMap,
  mysticalRegionDefinitionsList,
} from '../data/mysticalRegion/definitions';
import { IntimateTechnique } from '../types/dualCultivation';
import { realmbreaker } from '../util/realmbreaker';
import { corrupted } from '../util/corrupted';
import { harmonyConfigs } from '../harmony';
import { getExpectedPlayerPower } from '../util/getExpectedPlayerPower';
import { flag } from '../util/flag';
import { getCraftingEquipmentStats } from '../util/bonusPoolPerRealm';
import { evalExp, evalExpNoFloor } from '../util/evalExpNoFloor';
import { GameDialog } from '../components/game/GameDialog';
import { LoadedModsComponent } from '../components/game/LoadedModsComponent';
import PlayerComponent from '../components/game/PlayerComponent';
import {
  registerModKeybinding,
  getRegisteredKeybindValue,
} from '../components/contexts/keybindings/KeybindingsContext';
import { modScreenRegistry } from './modScreenRegistry';
import { modOptionsRegistry } from './modOptionsRegistry';
import { modTabRegistry } from './modTabRegistry';
import { modInventoryOverrideRegistry } from './modInventoryOverrideRegistry';
import { itemSelectionFlow } from '../mcp/itemSelectionFlow';
import { playerSpriteRegistry } from './playerSpriteRegistry';
import { modTranslationsRegistry } from './modTranslationsRegistry';
import { modUIRefreshRegistry } from './modUIRefreshRegistry';
import { modThemeRegistry } from './modThemeRegistry';
import { AVATAR_EFFECT_REGISTRY } from '../types/avatarEffects';
import * as ReactDOM from 'react-dom/client';
import * as MUI from '@mui/material';
import * as MuiIcons from '@mui/icons-material';
import { modStaticComponents } from './modStaticComponents';
import { getPillRealmMultiplier } from '../util/getPillRealmMultiplier';
import { evaluateScaling } from '../util/evaluateScaling';
import {
  getMaxCompletion,
  getMaxPerfection,
  getVariablesFromCraftingEntity,
  getBonusAndChance,
  getActualStat,
  evaluateCondition,
} from '../util/craftingUtils';
import { canUseAction } from '../screens/crafting/canUseAction';
import { getFullItem } from '../util/getFullItem';
import { getActionCost } from '../util/getActionCost';
import { craftingTechniqueFromKnown } from '../util/craftingTechniqueFromKnown';
import { techniqueFromKnown } from '../util/techniqueFromKnown';
import {
  getNextCondition,
  COMPLETION_BONUS_BUFF_NAME,
} from '../store/slices/crafting/turnHandling';
import { defaultRecipeStats, defaultProgressState } from '../store/slices/crafting/statics';
import { scaleEnemy } from '../util/scaleEnemy';
import { createEnemyCombatEntity } from '../util/createEnemyCombatEntity';
import { createPlayerCombatEntity } from '../util/createPlayerCombatEntity';
import { createPlayerCraftingEntity } from '../util/createPlayerCraftingEntity';
import { initialisePlayerCombatEquipment } from '../util/initialisePlayerCombatEquipment';
import { invalidatePlayerEntityCaches } from '../util/playerEntityCacheRevision';
import {
  battleLengthToTTK,
  getFlatHealth,
  difficultyToDamage,
  calculateEnemyHp,
  calculateEnemyPower,
} from '../util/battleLengthToTTK';
import { getItemCost } from '../util/getItemCost';
import { deriveRecipeDifficulty } from '../util/deriveRecipeDifficulty';
import { getTechniqueSlots } from '../util/getTechniqueSlots';
import { getMaxToxicity } from '../util/getMaxToxicity';
import { calculateDamage } from '../util/calculateDamage';
import { getPlayerRealmScaling } from '../util/getPlayerRealmScaling';
import { getVariablesFromEntity } from '../util/getVariablesFromEntity';
import { calculateHits } from '../util/calculateHits';
import { getPhysicalStatValue } from '../util/physicalStatScaling';
import { getAffinityMultiplier } from '../util/getAffinityMultiplier';
import { getItemBorderCol } from '../util/getItemBorderCol';
import { getCraftSkillBonus } from '../util/getCraftSkillBonus';
import { getCraftSkillCap } from '../util/getCraftSkillCap';
import { getCharismaDiscount } from '../util/getCharismaDiscount';
import { getReputationDiscount } from '../util/getReputationDiscount';
import { getReputationTierName } from '../util/getReputationTierName';
import { getYearElement } from '../util/getYearElement';
import { puppetTypes } from '../screens/trainingGround/puppetData';
import { realmToName, realmToTier, TechniqueElement, elementToName } from '../types';
import type { MysticalRegionDefinition } from '../types/mysticalRegion';
import type { KeybindingDefinition } from '../types/keybindings';
import type { Translatable } from '../types/translatable';
import { t, tr } from '../util/translation';
import { formatNumber } from '../util/formatNumber';
import {
  loadModConfig,
  saveModConfig,
  mergeModLists,
  updateModConfigMetadata,
  ModConfigEntry,
} from './modConfig';
import { ModManager } from './ModManager';
import { monsters } from '../data/monsters/monsters';
import { soulShardDelveMap, soulShardDelveConfigs } from '../data/soulShardDelve/soulShardDelves';
import { registerWorldAspect, worldAspectMap } from '../data/life/worldAspects';
import { lifeformMap } from '../data/life/forms/forms';
import { overrideLifeformVisuals } from './lifeformVisuals';
import {
  addTournamentConfig,
  addTournamentReward,
  allTournamentConfigs,
} from '../data/tournament/configs';
import type { SoulShardDelveConfig } from '../types/soulShardDelve';
import { getGlobalModFlags, setGlobalModFlag, setAllGlobalModFlags } from '../util/globalModFlags';
import { determineCurrentScreen } from '../util/determineCurrentScreen';
import { getMaxQiDroplets } from '../util/getMaxQiDroplets';
import { shuffleArray } from '../util/shuffleArray';
import { randomInt } from '../util/randomInt';
import { capitalise } from '../util/capitalise';
import { generateChineseName } from '../util/generateChineseName';
import { getCharacterStats } from '../util/getCharacterStats';
import { getDestinies } from '../util/getDestinies';
import { getMasteryPoints } from '../util/getMasteryPoints';
import { getLifeSpan } from '../util/getLifespan';
import { getBattlesenseBonus } from '../util/getBattlesenseBonus';
import { calculatePower } from '../util/calculatePower';
import { getQiAbsorption, getQiAbsorptionMultiplier } from '../util/getQiAbsorptionMultiplier';
import { getMountSpeed } from '../util/getMountSpeed';
import {
  getMoveSpeed,
  getMoveSpeedMultiplier,
  getReadableMoveSpeed,
} from '../util/getMoveSpeedMultiplier';
import { getExplorationBonus, getExplorationAmount } from '../util/getExplorationBonus';
import { getEffectivePillToxicity } from '../util/getEffectivePillToxicity';
import { getPillRealmPenalty } from '../util/getPillRealmPenalty';
import { getExpectedPhysicalStat, getScaledStat } from '../util/entityUtils';
import { itemsMatch, getItemKey, findMatchingItem } from '../util/itemMatching';
import { compareItem, groupItems, groupItemsGrid, groupRecipes } from '../util/groupItems';
import { getCharacterRelationship } from '../util/getCharacterRelationship';
import { getRelationshipArray, getCurrentRelDef } from '../util/getRelationshipArray';
import { getGiftInteraction } from '../util/getGiftInteraction';
import { getCharacterLocation } from '../util/getCharacterLocation';
import { getQiCondenseMultiplier } from '../util/getQiCondenseMultiplier';
import { getCondensationCost, canCondense } from '../util/condensationUtils';
import { discoverUnlockedLocations, getExplorationUnlockFlag } from '../util/locationUtils';
import { playerToEnemyEntity } from '../util/playerToEnemyEntity';
import { maxRealm } from '../util/maxRealm';
import {
  create30PercentUpgradeMap,
  createBarrierUpgradeMap,
  createCleanseUpgradeMap,
  createCostUpgradeMap,
  createDamageUpgradeMap,
  createHealingUpgradeMap,
  createMaxIncreaseUpgradeMap,
  createPowerUpgradeMap,
  createRequirementUpgradeMap,
  createScalingUpgradeMap,
  createStacksInflictedUpgradeMap,
  createStacksUpgradeMap,
  createTemporaryHealthUpgradeMap,
  createUpgradeMap,
  createUpgradeMapSimple,
  createUpgradeMapStepped,
} from '../data/techniques/mastery/createUpgradeMap';
import { createSingleTierMastery } from '../data/techniques/mastery/createSingleTierMastery';
import { createRoundBuffMap } from '../data/techniques/mastery/createRoundBuffMap';
import { createStackingRoundBuffMap } from '../data/techniques/mastery/createStackingRoundBuffMap';
import { createFullKindMap } from '../data/techniques/mastery/createFullKindMap';
import * as craftingMasteryUpgradeMaps from '../data/crafting/mastery/createUpgradeMap';
import { isDemoMode } from '../util/demoMode';
import { parseTooltipLine, expandTooltipTemplate } from '../components/tooltip/tooltipUtils';
import { expandTooltipTags } from '../components/tooltip/tooltipTagExpander';
import {
  advanceRound,
  advanceRoundBurst,
  beginRound,
  initCombat,
} from '../combat/combatActions';
import { cloneCombatState } from '../combat/cloneCombatState';
import { dropRenderOutput } from '../combat/dropRenderOutput';
import { consumeAutoUseItems } from '../combat/consumeAutoUseItems';
import { getAvailableAutoUseItems } from '../combat/getAvailableAutoUseItems';
import { withAssessmentObserver } from '../combat/assessmentObserver';
import { updatePlayerStanceFromRule } from '../combat/playerStanceHandling';

declare global {
  interface Window {
    React: typeof React;
    MaterialUI: typeof MUI;
    MaterialUIIcons: typeof MuiIcons;
    modAPI: ModAPI;
    AFNMMod?: { getMetadata: () => ModMetadata };
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    ReactDOM: any;
  }
}

// Tagged string versions for mod API (these return tagged strings instead of HTML spans)
const col = (text: string | number, color: string): string => `<${color}>${text}</${color}>`;
const loc = (text: string | number): string => `<loc>${text}</loc>`;
const rlm = (realm: Realm, progress?: RealmProgress): string => {
  const realmText = progress
    ? t(`${realmToName[realm]} (${realmToTier[realm]}) ${progress}`)
    : t(`${realmToName[realm]} (${realmToTier[realm]})`);
  return `<rlm>${realmText}</rlm>`;
};
const num = (number: string | number): string => {
  if (typeof number === 'number') {
    number = formatNumber(number);
  }
  return `<num>${number}</num>`;
};
const buf = (buff: Translatable): string => `<buf>${t(buff)}</buf>`;
const itm = (item: Translatable): string => `<itm>${t(item)}</itm>`;
const char = (text: string | number): string => `<char>${text}</char>`;
const elem = (element: TechniqueElement): string =>
  `<elem>${t(elementToName[element], {}, 'element')}</elem>`;

// Helper to count translation keys in a nested object
const countTranslationKeys = (obj: Record<string, unknown>): number => {
  let count = 0;
  for (const value of Object.values(obj)) {
    if (typeof value === 'string') {
      count++;
    } else if (typeof value === 'object' && value !== null) {
      count += countTranslationKeys(value as Record<string, unknown>);
    }
  }
  return count;
};

interface ModInfo {
  path: string;
  name: string;
  displayName?: string;
  isWorkshop: boolean;
  status: 'pending' | 'downloading' | 'extracting' | 'loading' | 'loaded' | 'failed';
  error?: string;
  metadata?: ModMetadata;
  output?: ModLogEntry[];
  workshopId?: string;
  description?: string;
  tags?: string[];
}

const ModLoaderContextProvider: React.FC<PropsWithChildren> = (props) => {
  const [loadedMods, setLoadedMods] = useState<LoadedModEntry[]>([]);
  const [_failedMods, setFailedMods] = useState<FailedModEntry[]>([]);
  const [showModLoad, setShowModLoad] = useState(false);
  const [_modInfos, setModInfos] = useState<ModInfo[]>([]);
  const [showModManager, setShowModManager] = useState(false);
  const [modConfigEntries, setModConfigEntries] = useState<ModConfigEntry[]>([]);
  const [_allModPaths, setAllModPaths] = useState<string[]>([]);
  const [workshopModPaths, setWorkshopModPaths] = useState<Set<string>>(new Set());

  const { version: appVersion } = useContext(AppVersionContext);

  async function extractAndLoadMod(
    modZipPath: string,
    modName: string,
    displayName: string = modName,
  ): Promise<{
    success: boolean;
    metadata?: ModMetadata;
    output: ModLogEntry[];
    extractedPath?: string;
  }> {
    const modOutput: ModLogEntry[] = [];

    const writeModOutput = (
      message: string,
      type: string,
      title: string,
      icon: string,
      ...optionalParams: unknown[]
    ) => {
      // Mod actions can replace data definitions without changing Redux inputs.
      invalidatePlayerEntityCaches();
      modOutput.push({
        type,
        title,
        icon,
        message,
        data: optionalParams.length > 0 ? optionalParams : undefined,
        timestamp: new Date(),
      });
      console.log(message, optionalParams);
    };

    let isFutureVersion = false;
    let modGameVersion: string | undefined;
    try {
      // Step 1: Extract the mod if needed
      const extractResult = await window.myFS?.extractMod(modZipPath);

      if (!extractResult?.extractedPath || !extractResult.success) {
        throw new Error(extractResult?.error || 'Failed to extract mod');
      }

      const extractedPath = extractResult.extractedPath;
      writeModOutput(
        `Mod extracted to: ${extractedPath}`,
        'system',
        'Mod Extraction',
        'ExtensionOutlined',
      );

      // Step 2: Read the mod content
      const modContents = await window.myFS?.readModContent(extractedPath);

      if (!modContents?.content || !modContents.success) {
        throw new Error(modContents?.error || 'Failed to read mod content');
      }

      console.log('------------------------------');
      console.log(`Loading mod ${modName} from ${extractedPath}...`);

      // Step 3: Auto-load translation files from the mod's translations/ folder
      const translationsResult = await window.myFS?.readModTranslations(extractedPath);
      if (translationsResult?.success) {
        if (translationsResult.template) {
          modTranslationsRegistry.registerTemplate(modName, translationsResult.template);
        }
        if (translationsResult.translations) {
          for (const { language, data } of translationsResult.translations) {
            modTranslationsRegistry.register(modName, language, data, 'auto');
            writeModOutput(
              `Auto-loaded ${language} translations`,
              'system',
              'Translations',
              'TranslateOutlined',
            );
          }
        }
      }

      const processedContent = modContents.content.replace(
        /mod:\/\//g,
        `mod://${modContents.folder}/`,
      );

      const modAPI: ModAPI = {
        gameData: {
          physicalStats: physicalStatDefinitions,
          forgedStats,
          startingTreasures,
          backgrounds: {
            child: childBackgrounds,
            treasures: startingTreasures,
          },
          auction: auctionItemPool,
          items: itemMap,
          characters: characterMap,
          breakthroughs: breakthroughMap,
          calendarEvents: calendar,
          craftingTechniques: craftingTechniqueMap,
          recipeConditionEffects: craftingConditions,
          destinies: destiniesMap,
          triggeredEvents: triggeredEvents,
          crops: crops,
          locations: locationMap,
          expeditionTiles: tilesByExpeditionMap,
          manuals: manualsMap,
          mineConfigs: mineConfigs,
          quests: questMap,
          techniques: techniqueMap,
          combatVfx,
          buffs: getAllBuffs(),
          techniqueBuffs: {
            blood: {
              bloodCorruption: bloodCorruption,
              bloodReinforcement: bloodReinforcement,
              lifeforceCorruption: lifeforceCorruption,
              bloodReservoir: bloodReservoir,
              bloodEcho: bloodEcho,
            },
            blossom: {
              fragrantBlossom: fragrantBlossom,
              fatalFlora: fatalFlora,
              fatalFloraRazor: fatalFloraRazor,
              fatalFloraIron: fatalFloraIron,
              fatalFloraRadiant: fatalFloraRadiant,
              fatalFloraToxic: fatalFloraToxic,
              fatalFloraWithering: fatalFloraWithering,
              razorBlossom: razorBlossom,
              ironBlossom: ironBlossom,
              witheringBlossom: witheringBlossom,
              radiantBlossom: radiantBlossom,
              toxicBlossom: toxicBlossom,
              rot: rot,
            },
            celestial: {
              sunlight: sunlight,
              moonlight: moonlight,
              moonchill: moonchill,
              sunfury: sunfury,
              lunarAttunement: lunarAttunement,
              solarAttunement: solarAttunement,
              moonScorched: moonScorched,
            },
            cloud: {
              clouds: clouds,
              thunderAspect: thunderAspect,
              galeAspect: galeAspect,
              mistAspect: mistAspect,
              monsoonAspect: monsoonAspect,
              blizzardAspect: blizzardAspect,
            },
            fist: {
              flow: flow,
              deadlyFocus: deadlyFocus,
              rippleForce: rippleForce,
              transcendentFocus: transcendentFocus,
              goldenAura: goldenAura,
            },
            weapon: {
              metalShard: metalShard,
              metalFragment: metalFragment,
              magnetizedMetal: magnetizedMetal,
            },
          },
          guilds: guildMap,
          dualCultivationTechniques: dualCultivationTechniques,
          enchantments: enchantments,
          fallenStars: fallenStars,
          rooms: rooms,
          researchableMap: researchableMap,
          uncutStones: uncutStones,
          mysticalRegionBlessings: blessings,
          mysticalRegionDefinitions: mysticalRegionDefinitionMap,
          tournamentConfigs: allTournamentConfigs(),
          harmonyConfigs: harmonyConfigs,
          puppets: puppetTypes,
          monsters: monsters,
          soulShardDelves: soulShardDelveMap,
          worldAspects: worldAspectMap,
          lifeforms: lifeformMap,
          alternativeStarts: alternativeStarts,
          tutorials: {
            newGameTutorials: newGameTutorials,
            tutorialTriggers: tutorialTriggers,
          },
        },
        actions: {
          addAwakening,
          overrideForging,
          overrideLifeformVisuals,
          addBirthBackground: () => {
            throw new Error('addBirthBackground has been deprecated.');
          },
          addChildBackground: (background: Background, glyph?: React.ReactNode) => {
            if (glyph !== undefined) {
              childhoodGlyphs[background.name] = glyph;
            }
            childBackgrounds.push(background);
            backgrounds.push(background);
            backgroundMap[background.name] = background;
            writeModOutput(
              background.name || 'Unnamed Background',
              'background',
              'Background Added',
              'PersonAddOutlined',
              background,
            );
          },
          addTeenBackground: (background: Background) => {
            registerStartingTreasure(background);
            writeModOutput(
              background.name || 'Unnamed Background',
              'background',
              'Background Added',
              'PersonAddOutlined',
              background,
            );
            console.error(
              'addTeenBackground has been deprecated. Use addStartingTreasure instead.',
            );
          },
          addStartingTreasure: (treasure: StartingTreasure) => {
            registerStartingTreasure(treasure);
            writeModOutput(
              treasure.name,
              'background',
              'Treasure Added',
              'PersonAddOutlined',
              treasure,
            );
          },
          addItem: (item: Item): void => {
            // Update or add to items array
            const existingIndex = items.findIndex((i) => i.name === item.name);
            if (existingIndex >= 0) {
              items[existingIndex] = item;
            } else {
              items.push(item);
            }
            itemMap[item.name] = item;
            if (item.kind === 'recipe') {
              registerCraftingRecipe(item);
            } else {
              unregisterCraftingRecipe(item.name);
            }
            // If this is a condensation art, update condensationArts and regenerate all breakthroughs
            if (item.kind === 'condensation_art') {
              const art = item as CondensationArtItem;
              const artIndex = condensationArts.findIndex((a) => a.name === art.name);
              if (artIndex >= 0) {
                condensationArts[artIndex] = art;
              } else {
                condensationArts.push(art);
              }
              // Regenerate all qiCondensation breakthroughs from the arts
              breakthroughMap.qiCondensation.length = 0;
              for (const a of condensationArts) {
                breakthroughMap.qiCondensation.push(createCondensationBreakthrough(a));
              }
            }
            if (item.kind === 'blueprint') {
              registerRoom(item.room);
            }
            writeModOutput(
              item.name || 'Unnamed Item',
              'item',
              'Item Added',
              item.icon || 'AddCircleOutlined',
              item,
            );
          },
          addItemToShop: (
            item: Item,
            stacks: number,
            location: string,
            realm: Realm,
            valueModifier?: number,
            reputation?: ReputationTier,
          ) => {
            const actualLocation = locationMap[location];
            if (!actualLocation) {
              throw new Error('Location not found: ' + location);
            }

            const building = actualLocation.buildings?.find((e) => e.kind === 'market');
            if (!building) {
              throw new Error('Location does not have a market: ' + location);
            }

            if (reputation) {
              if (!building.reputationPool) {
                building.reputationPool = {
                  mundane: [],
                  bodyForging: [],
                  meridianOpening: [],
                  qiCondensation: [],
                  coreFormation: [],
                  pillarCreation: [],
                  lifeFlourishing: [],
                  worldShaping: [],
                  innerGenesis: [],
                  soulAscension: [],
                };
              }

              building.reputationPool[realm].push({
                name: item.name,
                stacks: stacks,
                valueModifier: valueModifier ?? 1,
                reputation: reputation,
              });
            } else {
              building.itemPool[realm].push({
                name: item.name,
                stacks: stacks,
                valueModifier: valueModifier ?? 1,
              });
            }

            writeModOutput(
              `${item.name} (to ${location} shop)`,
              'commerce',
              'Shop Item Added',
              item.icon || 'AddCircleOutlined',
              item,
            );
          },
          addItemToGuild: (
            item: Item,
            stacks: number,
            guild: string,
            rank: number,
            valueModifier?: number,
            reputation?: ReputationTier,
          ) => {
            const actualGuild = guildMap[guild];
            if (!actualGuild) {
              throw new Error('Guild not found: ' + guild);
            }

            if (!actualGuild.rankShop[rank]) {
              actualGuild.rankShop[rank] = [];
            }

            actualGuild.rankShop[rank].push({
              name: item.name,
              stacks: stacks,
              valueModifier: valueModifier ?? 1,
              reputation: reputation,
            });

            writeModOutput(
              `${item.name} (to ${guild} rank ${rank} shop)`,
              'commerce',
              'Guild Item Added',
              item.icon || 'AddCircleOutlined',
              item,
            );
          },
          addRecipeToLibrary: (item: Item): void => {
            sectRecipeHall.recipePool[item.realm].push(item.name);
            writeModOutput(
              `${item.name} (recipe)`,
              'recipe',
              'Recipe Added',
              item.icon || 'BookOutlined',
              item,
            );
          },
          addToSectShop: (
            item: Item,
            stacks: number,
            realm: Realm,
            valueModifier?: number,
            reputation?: ReputationTier,
          ) => {
            if (reputation) {
              if (!sectFavourExchange.reputationPool) {
                sectFavourExchange.reputationPool = {
                  mundane: [],
                  bodyForging: [],
                  meridianOpening: [],
                  qiCondensation: [],
                  coreFormation: [],
                  pillarCreation: [],
                  lifeFlourishing: [],
                  worldShaping: [],
                  innerGenesis: [],
                  soulAscension: [],
                };
              }

              sectFavourExchange.reputationPool[realm].push({
                name: item.name,
                stacks: stacks,
                valueModifier: valueModifier ?? 1,
                reputation: reputation,
              });
            } else {
              sectFavourExchange.itemPool[realm].push({
                name: item.name,
                stacks: stacks,
                valueModifier: valueModifier ?? 1,
              });
            }

            writeModOutput(
              `${item.name} (to sect shop)`,
              'commerce',
              'Sect Shop Item Added',
              item.icon || 'AddCircleOutlined',
              item,
            );
          },
          addItemToFallenStar: (item: Item, realm: Realm) => {
            const fallenStar = fallenStars.find((fs) => fs.realm === realm);
            if (!fallenStar) {
              throw new Error('Fallen Star not found for realm: ' + realm);
            }

            fallenStar.rewardPool.push({ name: item.name });

            writeModOutput(
              `${item.name} (to ${realm} fallen star)`,
              'location',
              'Fallen Star Item Drop Added',
              item.icon || 'AddCircleOutlined',
              item,
            );
          },
          addItemToAuction: (
            item: Item,
            chance: number,
            condition: string,
            countOverride?: number,
            countMultiplier?: number,
          ): void => {
            auctionItemPool[item.realm].push({
              item: item,
              chance: chance,
              condition: condition,
              countOverride: countOverride,
              countMultiplier: countMultiplier,
            });
            writeModOutput(
              `${item.name} (auction)`,
              'commerce',
              'Auction Item Added',
              item.icon || 'AddCircleOutlined',
              item,
            );
          },
          addRecipeToResearch: (baseItem: Item, recipe: RecipeItem): void => {
            researchableMap[baseItem.name].push(recipe);
            writeModOutput(
              recipe.name || 'Unnamed Recipe',
              'recipe',
              'Research Recipe Added',
              recipe.icon || 'BookOutlined',
              recipe,
            );
          },
          addCharacter: (character: Character): void => {
            // characterMap is the single source of truth for characters; every
            // consumer iterates it via Object.values, so adding to the map is
            // all that is needed to make a modded character appear everywhere.
            characterMap[character.name] = character;
            writeModOutput(
              character.name || 'Unnamed Character',
              'character',
              'Character Added',
              character.portrait || 'PersonAddOutlined',
              character,
            );
          },
          addBreakthrough: (realm: Realm, breakthrough: Breakthrough): void => {
            assertCanRegisterBreakthroughForRealm(realm);
            ensureBreakthroughProgress(breakthrough);
            breakthroughMap[realm].push(breakthrough);
            writeModOutput(
              breakthrough.name || 'Unnamed Breakthrough',
              'advancement',
              'Breakthrough Added',
              'AutoAwesomeOutlined',
              breakthrough,
            );
          },
          addCalendarEvent: (event: CalendarEvent): void => {
            calendar.push(event);
            writeModOutput(
              event.name || 'Unnamed Event',
              'event',
              'Calendar Event Added',
              'StarOutlined',
              event,
            );
          },
          addCraftingTechnique: (technique: CraftingTechnique): void => {
            craftingTechniques.push(technique);
            craftingTechniqueMap[technique.name] = technique;
            writeModOutput(
              technique.name || 'Unnamed Technique',
              'crafting',
              'Crafting Technique Added',
              technique.icon || 'BuildOutlined',
              technique,
            );
          },
          addDestiny: (destiny: Destiny): void => {
            destinies.push(destiny);
            destiniesMap[destiny.name] = destiny;
            writeModOutput(
              destiny.name || 'Unnamed Destiny',
              'destiny',
              'Destiny Added',
              'AutoAwesomeOutlined',
              destiny,
            );
          },
          addTriggeredEvent: (event: TriggeredEvent): void => {
            triggeredEvents.push(event);
            writeModOutput(
              event.name || 'Unnamed Event',
              'event',
              'Triggered Event Added',
              'StarOutlined',
              event,
            );
          },
          addCrop: (realm: Realm, crop: Crop): void => {
            crops[realm].push(crop);
            writeModOutput(
              `${crop.item || 'Unnamed Crop'} (${realm})`,
              'farming',
              'Crop Added',
              'AddCircleOutlined',
              crop,
            );
          },
          addLocation: (location: GameLocation): void => {
            locations.push(location);
            locationMap[location.name] = location;
            writeModOutput(
              location.name || 'Unnamed Location',
              'location',
              'Location Added',
              location.icon || 'LocationOnOutlined',
              location,
            );
          },
          addManual: (manual: ManualItem): void => {
            manuals.push(manual);
            manualsMap[manual.name] = manual;
            writeModOutput(
              manual.name || 'Unnamed Manual',
              'knowledge',
              'Manual Added',
              manual.icon || 'BookOutlined',
              manual,
            );
          },
          addMineConfig: (mineId: string, config: MineConfig): void => {
            if (mineConfigs[mineId]) {
              throw new Error(
                `Mine id "${mineId}" is already registered. Use a unique mineId when adding a new mine.`,
              );
            }
            if (config.id !== mineId) {
              throw new Error(
                `Mine id mismatch: addMineConfig was called with mineId "${mineId}" but config.id is "${config.id ?? '<missing>'}".`,
              );
            }
            mineConfigs[mineId] = config;
            writeModOutput(
              `${config.chartTitle || mineId}`,
              'location',
              'Mine Added',
              'DiamondOutlined',
              config,
            );
          },
          addMineChamber: (
            mineId: string,
            realm: Realm,
            progress: RealmProgress,
            chamber: MineChamber,
          ): void => {
            const config = mineConfigs[mineId];
            if (!config) {
              throw new Error('Unknown mineId: ' + mineId);
            }
            if (!config.chambers[realm]) {
              throw new Error(
                `Mine "${mineId}" has no chambers for realm ${realm}; cannot add chamber "${chamber.name ?? 'Unnamed'}".`,
              );
            }
            const realmChambers = config.chambers[realm]!;
            if (!realmChambers[progress]) {
              realmChambers[progress] = [];
            }
            realmChambers[progress]!.push(chamber);
            writeModOutput(
              `${chamber.name || 'Unnamed Chamber'} (${mineId} ${realm} ${progress})`,
              'location',
              'Mine Chamber Added',
              'DiamondOutlined',
              chamber,
            );
          },
          addQuest: (quest: Quest): void => {
            quests.push(quest);
            questMap[quest.name] = quest;
            writeModOutput(
              quest.name || 'Unnamed Quest',
              'quest',
              'Quest Added',
              'StarOutlined',
              quest,
            );
          },
          addCombatVfx: registerCombatVfx,
          addTechnique: (technique: Technique): void => {
            techniques.push(technique);
            techniqueMap[technique.name] = technique;
            if (technique.realm) {
              const techniqueType = technique.type;
              const itemElement: TechniqueElement =
                techniqueType === 'origin' || techniqueType === undefined
                  ? 'none'
                  : Array.isArray(techniqueType)
                    ? (techniqueType[0] ?? 'none')
                    : techniqueType;
              const techniqueItem: TechniqueItem = {
                subKind: 'technique',
                technique: technique.name,
                kind: 'technique',
                name: technique.name,
                element: itemElement,
                description: t("The knowledge of how to perform the '{e_name}' technique.", {
                  e_name: technique.name,
                }),
                icon: technique.icon,
                stacks: 1,
                rarity: 'mundane',
                realm: technique.realm,
              };
              items.push(techniqueItem);
              itemMap[techniqueItem.name] = techniqueItem;
            }
            writeModOutput(
              technique.name || 'Unnamed Technique',
              'technique',
              'Technique Added',
              technique.icon || 'AutoAwesomeOutlined',
              technique,
            );
          },
          linkLocations: (existing: string, link: ConditionalLink | ExplorationLink): void => {
            const location = locationMap[existing];
            if (!location) {
              throw new Error('Location not found: ' + existing);
            }
            location.unlocks.push(link);
            writeModOutput(
              `${existing} → ${link.location.name || 'Unknown Location'}`,
              'location',
              'Locations Linked',
              'LocationOnOutlined',
              existing,
              link,
            );
          },
          registerRootLocation: (locationName: string, condition: string): void => {
            if (!locationMap[locationName]) {
              throw new Error('Location not found: ' + locationName);
            }
            registerRootLocation(locationName, condition);
            writeModOutput(
              locationName,
              'location',
              'Root Location Registered',
              'ExploreOutlined',
              { locationName, condition },
            );
          },
          addBuildingsToLocation: (location: string, buildings: LocationBuilding[]): void => {
            const loc = locationMap[location];
            if (!loc) {
              throw new Error('Location not found: ' + location);
            }
            if (!loc.buildings) {
              loc.buildings = [];
            }
            loc.buildings.push(...buildings);
            writeModOutput(
              `Added ${buildings.length} building(s) to ${location}`,
              'location',
              'Buildings Added',
              'BuildOutlined',
              location,
              buildings,
            );
          },
          addExpeditionTiles: (expeditionName: string, tiles: ExpeditionTiles[]): void => {
            if (tilesByExpeditionMap[expeditionName]) {
              tilesByExpeditionMap[expeditionName].push(...tiles);
            } else {
              tilesByExpeditionMap[expeditionName] = [...tiles];
            }
            writeModOutput(
              `${expeditionName} (+${tiles.length} tile(s))`,
              'expedition',
              'Expedition Tiles Added',
              'MapOutlined',
              expeditionName,
              tiles,
            );
          },
          isRegisteredAltarLocation: (locationName: string): boolean =>
            isRegisteredAltarLocation(locationName),
          getLocationAltarReward: (location: string) => getLocationAltarReward(location),
          getCoreFormationAltarStats: (breakthrough) => getCoreFormationAltarStats(breakthrough),
          addEnemiesToLocation: (location: string, enemies: LocationEnemy[]): void => {
            const loc = locationMap[location];
            if (!loc) {
              throw new Error('Location not found: ' + location);
            }
            if (!loc.enemies) {
              loc.enemies = [];
            }
            loc.enemies.push(...enemies);
            writeModOutput(
              `Added ${enemies.length} enemy/enemies to ${location}`,
              'location',
              'Enemies Added',
              'PersonAddOutlined',
              location,
              enemies,
            );
          },
          addEventsToLocation: (location: string, events: LocationEvent[]): void => {
            const loc = locationMap[location];
            if (!loc) {
              throw new Error('Location not found: ' + location);
            }
            if (!loc.events) {
              loc.events = [];
            }
            loc.events.push(...events);
            writeModOutput(
              `Added ${events.length} event(s) to ${location}`,
              'location',
              'Events Added',
              'AutoAwesomeOutlined',
              location,
              events,
            );
          },
          addExplorationEventsToLocation: (location: string, events: LocationEvent[]): void => {
            const loc = locationMap[location];
            if (!loc) {
              throw new Error('Location not found: ' + location);
            }
            if (!loc.explorationEvent) {
              loc.explorationEvent = [];
            }
            loc.explorationEvent.push(...events);
            writeModOutput(
              `Added ${events.length} exploration event(s) to ${location}`,
              'location',
              'Exploration Events Added',
              'LocationOnOutlined',
              location,
              events,
            );
          },
          addMapEventsToLocation: (location: string, mapEvents: LocationMapEvent[]): void => {
            const loc = locationMap[location];
            if (!loc) {
              throw new Error('Location not found: ' + location);
            }
            if (!loc.mapEvents) {
              loc.mapEvents = [];
            }
            loc.mapEvents.push(...mapEvents);
            writeModOutput(
              `Added ${mapEvents.length} map event(s) to ${location}`,
              'location',
              'Map Events Added',
              'LocationOnOutlined',
              location,
              mapEvents,
            );
          },
          addMissionsToLocation: (location: string, missions: SectMission[]): void => {
            const loc = locationMap[location];
            if (!loc) {
              throw new Error('Location not found: ' + location);
            }
            if (!loc.missions) {
              loc.missions = [];
            }
            loc.missions.push(...missions);
            writeModOutput(
              `Added ${missions.length} mission(s) to ${location}`,
              'location',
              'Missions Added',
              'BookOutlined',
              location,
              missions,
            );
          },
          addCraftingMissionsToLocation: (location: string, missions: CraftingMission[]): void => {
            const loc = locationMap[location];
            if (!loc) {
              throw new Error('Location not found: ' + location);
            }
            if (!loc.crafting) {
              loc.crafting = [];
            }
            loc.crafting.push(...missions);
            writeModOutput(
              `Added ${missions.length} crafting mission(s) to ${location}`,
              'location',
              'Crafting Missions Added',
              'BuildOutlined',
              location,
              missions,
            );
          },
          addQuestToRequestBoard: (
            quest: Quest,
            realm: Realm,
            rarity: Rarity,
            condition: string,
            location: string,
          ): void => {
            const loc = locationMap[location];
            if (!loc) {
              throw new Error('Location not found: ' + location);
            }

            const building = loc.buildings?.find((e) => e.kind === 'requestBoard') as
              RequestBoardBuilding | undefined;
            if (!building) {
              throw new Error('Location does not have a request board: ' + location);
            }

            if (!questMap[quest.name]) {
              quests.push(quest);
              questMap[quest.name] = quest;
            }

            const request: Request = {
              quest: quest.name,
              rarity: rarity,
              condition: condition,
            };
            building.requests[realm].push(request);

            writeModOutput(
              `${quest.name} (to ${location} request board)`,
              'location',
              'Request Board Quest Added',
              'AssignmentOutlined',
              quest,
            );
          },
          addMusic: (name: string, variations: string[]): void => {
            musicMap[name] = variations;
            writeModOutput(
              name || 'Unnamed Music',
              'audio',
              'Music Added',
              'MusicNoteOutlined',
              name,
              variations.join(', '),
            );
          },
          addSfx: (name: string, path: string): void => {
            soundEffectMap[name] = path;
            writeModOutput(
              name || 'Unnamed Sound Effect',
              'audio',
              'Sound Effect Added',
              'VolumeUpOutlined',
              name,
              path,
            );
          },
          addGuild: (guild) => {
            guildMap[guild.name] = guild;
            writeModOutput(
              guild.name || 'Unnamed Guild',
              'organization',
              'Guild Added',
              'GroupOutlined',
              guild,
            );
          },
          addDualCultivationTechnique: (technique: IntimateTechnique) => {
            dualCultivationTechniques.push(technique);
            writeModOutput(
              technique.name || 'Unnamed Technique',
              'technique',
              'Dual Cultivation Added',
              'FavoriteOutlined',
              technique,
            );
          },
          addEnchantment: (enchantment: Enchantment) => {
            (enchantments as Enchantment[]).push(enchantment);
            enchantmentMap[enchantment.name] = enchantment;
            writeModOutput(
              enchantment.name || 'Unnamed Enchantment',
              'magic',
              'Enchantment Added',
              'AutoAwesomeOutlined',
              enchantment,
            );
          },
          addFallenStar: (fallenStar) => {
            fallenStars.push(fallenStar);
            writeModOutput(
              fallenStar.name || 'Unnamed Fallen Star',
              'rare',
              'Fallen Star Added',
              'StarOutlined',
              fallenStar,
            );
          },
          addResearchableRecipe: (baseItem: string, recipe: RecipeItem) => {
            const researchList = researchableMap[baseItem] || [];
            researchList.push(recipe);
            researchableMap[baseItem] = researchList;
            writeModOutput(
              `${recipe.name || 'Unnamed Recipe'} (research)`,
              'recipe',
              'Research Recipe Added',
              recipe.icon || 'BookOutlined',
              baseItem,
              recipe,
            );
          },
          addUncutStone: (realm, uncutStone) => {
            uncutStones[realm]?.items.push(uncutStone);
            writeModOutput(
              uncutStone.name || 'Unnamed Stone',
              'material',
              'Uncut Stone Added',
              'DiamondOutlined',
              uncutStone,
            );
          },
          addMysticalRegionBlessing: (blessing) => {
            blessings.push(blessing);
            writeModOutput(
              blessing.buff?.name || 'Unnamed Blessing',
              'blessing',
              'Blessing Added',
              'AutoAwesomeOutlined',
              blessing,
            );
          },
          addMysticalRegionDefinition: (definition: MysticalRegionDefinition) => {
            if (!definition?.id) {
              throw new Error('addMysticalRegionDefinition: definition.id is required.');
            }
            if (mysticalRegionDefinitionMap[definition.id]) {
              throw new Error(
                `Mystical region definition id "${definition.id}" is already registered. Use a unique id when adding a new definition.`,
              );
            }
            mysticalRegionDefinitionMap[definition.id] = definition;
            mysticalRegionDefinitionsList.push(definition);
            writeModOutput(
              definition.id,
              'mysticalRegion',
              'Mystical Region Definition Added',
              'AutoAwesomeOutlined',
              definition,
            );
          },
          addTournamentConfig: (config) => {
            addTournamentConfig(config);
            writeModOutput(
              config.id || 'Unnamed Tournament',
              'tournament',
              'Tournament Added',
              'EmojiEventsOutlined',
              config,
            );
          },
          addTournamentReward: (tournamentId, tier) => {
            addTournamentReward(tournamentId, tier);
            writeModOutput(
              `${tournamentId} (placement ≤ ${tier.placementMin})`,
              'tournament',
              'Tournament Reward Added',
              'CardGiftcardOutlined',
              { tournamentId, tier },
            );
          },
          addHarmonyType: (harmonyType: RecipeHarmonyType, config: HarmonyTypeConfig) => {
            harmonyConfigs[harmonyType] = config;
            writeModOutput(
              config.name || 'Unnamed Harmony Type',
              'harmony',
              'Harmony Type Added',
              'AccountTreeOutlined',
              { harmonyType, config },
            );
          },
          addWorldAspect: (aspect) => {
            registerWorldAspect(aspect);
            writeModOutput(aspect.id, 'worldAspect', 'World Aspect Added', 'PublicOutlined');
          },
          addSoulShardDelve: (delve: SoulShardDelveConfig): void => {
            if (soulShardDelveMap[delve.key]) {
              throw new Error(
                `Soul shard delve key "${delve.key}" is already registered. Use a unique key when adding a new delve.`,
              );
            }
            soulShardDelveMap[delve.key] = delve;
            soulShardDelveConfigs.push(delve);
            writeModOutput(
              delve.key || 'Unnamed Delve',
              'delve',
              'Soul Shard Delve Added',
              'ExploreOutlined',
              delve,
            );
          },
          addScreen: (config: ModScreenConfig) => {
            modScreenRegistry.registerScreen(modName, config);
            writeModOutput(config.key, 'screen', 'Screen Registered', 'DashboardOutlined', config);
          },
          addTab: (slot, config) => {
            modTabRegistry.register(slot, modName, config);
            writeModOutput(
              `${slot} / ${config.title}`,
              'tab',
              'Tab Registered',
              'TabOutlined',
              config,
            );
          },
          addPuppetType: (puppet) => {
            puppetTypes.push(puppet);
            writeModOutput(
              puppet.name || 'Unnamed Puppet',
              'puppet',
              'Puppet Added',
              puppet.image,
              puppet,
            );
          },
          addAlternativeStart: (start: AlternativeStart) => {
            // Check if already exists
            const existingIndex = alternativeStarts.findIndex((s) => s.name === start.name);
            if (existingIndex >= 0) {
              alternativeStarts[existingIndex] = start;
            } else {
              alternativeStarts.push(start);
            }
            alternativeStartMap[start.name] = start;

            // Register the start location as a root with condition '1' (always active)
            registerRootLocation(start.startLocation, '1');

            writeModOutput(
              start.displayName || start.name,
              'alternativeStart',
              'Alternative Start Added',
              'PlayArrowOutlined',
              start,
            );
          },
          addPlayerSprite: (sprite: PlayerSprite) => {
            playerSpriteRegistry.register(sprite);
            writeModOutput(
              sprite.name || sprite.id,
              'playerSprite',
              'Player Sprite Added',
              sprite.image?.idle ?? sprite.sprites?.base ?? '',
              sprite,
            );
          },
          addAvatarShader: (id, shader) => {
            AVATAR_EFFECT_REGISTRY[id] = shader;
            writeModOutput(id, 'avatarShader', 'Avatar Shader Registered', 'AutoAwesomeOutlined');
          },
          addTranslation: (language: string, translations: Record<string, unknown>) => {
            modTranslationsRegistry.register(modName, language, translations);
            const keyCount = countTranslationKeys(translations);
            writeModOutput(
              `${language.toUpperCase()} (${keyCount} keys)`,
              'translation',
              'Translation Added',
              'TranslateOutlined',
              { language, keyCount },
            );
          },
          setLanguageFontSize: (language: string, multiplier: number) => {
            modThemeRegistry.setLanguageFontSize(language, multiplier);
            writeModOutput(
              `${language.toUpperCase()} font size: ${Math.round(multiplier * 100)}%`,
              'theme',
              'Language Font Size Set',
              'TextFieldsOutlined',
              { language, multiplier },
            );
          },
          addCustomFont: (
            fontFamily: string,
            fontUrl: string,
            format: 'opentype' | 'truetype' | 'woff' | 'woff2',
            options?: { fontWeight?: number; fontStyle?: 'normal' | 'italic' },
          ) => {
            modThemeRegistry.addCustomFont({
              fontFamily,
              fontUrl,
              format,
              fontWeight: options?.fontWeight,
              fontStyle: options?.fontStyle,
            });
            writeModOutput(fontFamily, 'theme', 'Custom Font Added', 'FontDownloadOutlined', {
              fontFamily,
              format,
              ...options,
            });
          },
          setCustomFontFamily: (fontFamily: string) => {
            modThemeRegistry.setCustomFontFamily(fontFamily);
            writeModOutput(fontFamily, 'theme', 'Custom Font Family Set', 'FontDownloadOutlined', {
              fontFamily,
            });
          },
          addThemeOverride: (overrides: Record<string, unknown>) => {
            modThemeRegistry.addThemeOverride(overrides);
            const overrideKeys = Object.keys(overrides);
            writeModOutput(
              `Theme override: ${overrideKeys.join(', ')}`,
              'theme',
              'Theme Override Added',
              'PaletteOutlined',
              overrides,
            );
          },
          registerOptionsUI: (component) => {
            modOptionsRegistry.register(modName, component);
            writeModOutput(modName, 'options', 'Options UI Registered', 'SettingsOutlined');
          },
          setGlobalFlag: (flag: string, value: number) => {
            setGlobalModFlag(flag, value);
            window.myFS?.writeGlobalModFlag(getGlobalModFlags()).catch((error) => {
              console.error('Error writing global mod flags:', error);
            });
          },
          getGlobalFlags: () => {
            return getGlobalModFlags();
          },
          registerKeybinding: (definition: KeybindingDefinition) => {
            registerModKeybinding({ ...definition, modName: displayName });
            writeModOutput(
              `${definition.action} (${definition.defaultKey})`,
              'keybinding',
              'Keybinding Registered',
              'KeyboardOutlined',
              definition,
            );
          },
          triggerUIReset: () => {
            modUIRefreshRegistry.triggerRefresh();
          },
        },
        utils: {
          itemSelectionFlow,
          alpha: alpha,
          alphaPlus: alphaPlus,
          realmbreaker: realmbreaker,
          corrupted: corrupted,
          createCombatEvent: createCombatEvent,
          createCullingMission: createCullingMission,
          createCollectionMission: createCollectionMission,
          createDeliveryMission: createDeliveryMission,
          createHuntQuest: createHuntQuest,
          createPackQuest: createPackQuest,
          createDeliveryQuest: createDeliveryQuest,
          createFetchQuest: createFetchQuest,
          createCraftingMission: createCraftingMission,
          createQuestionAnswerList: createQuestionAnswerList,
          getExpectedHealth: getFlatHealth,
          getExpectedPower: getExpectedPower,
          getExpectedDefense: getExpectedDefense,
          getExpectedBarrier: getFlatHealth,
          getExpectedToxicity: getExpectedToxicity,
          getExpectedPool: getExpectedPool,
          getExpectedIntensity: getExpectedIntensity,
          getExpectedControl: getExpectedControl,
          getExpectedArtefactPower: getExpectedArtefactPower,
          getBreakthroughCharisma: getBreakthroughCharisma,
          getClothingDefense: getClothingDefense,
          getClothingCharisma: getClothingCharisma,
          getRealmQi: getRealmQi,
          getBreakthroughQi: getBreakthroughQi,
          getMaxQi: getMaxQi,
          getNumericReward: getNumericReward,
          getExpectedPlayerPower: getExpectedPlayerPower,
          flag: flag,
          getCraftingEquipmentStats: getCraftingEquipmentStats,
          evalExp: evalExp,
          evalExpNoFloor: evalExpNoFloor,
          getPillRealmMultiplier: getPillRealmMultiplier,
          col: col,
          loc: loc,
          rlm: rlm,
          num: num,
          buf: buf,
          itm: itm,
          char: char,
          elem: elem,
          evaluateScaling: evaluateScaling,
          calculateCraftingOvercrit: calculateOvercrit,
          getMaxCompletion: getMaxCompletion,
          getMaxPerfection: getMaxPerfection,
          canUseAction: canUseAction,
          getFullItem: getFullItem,
          craftingTechniqueFromKnown: craftingTechniqueFromKnown,
          techniqueFromKnown: techniqueFromKnown,
          scaleEnemy: scaleEnemy,
          calculateEnemyHp: calculateEnemyHp,
          calculateEnemyPower: calculateEnemyPower,
          createEnemyCombatEntity: createEnemyCombatEntity,
          createPlayerCombatEntity: createPlayerCombatEntity,
          createPlayerCraftingEntity: createPlayerCraftingEntity,
          battleLengthToTTK: battleLengthToTTK,
          difficultyToDamage: difficultyToDamage,
          getItemCost: getItemCost,
          deriveRecipeDifficulty: deriveRecipeDifficulty,
          getTechniqueSlots: getTechniqueSlots,
          getMaxToxicity: getMaxToxicity,
          calculateDamage: calculateDamage,
          formatNumber: formatNumber,
          getPlayerRealmScaling: getPlayerRealmScaling,
          getVariablesFromEntity: (entity: CombatEntity, opponent?: CombatEntity) =>
            getVariablesFromEntity(entity, opponent).asRecord(),
          calculateHits: calculateHits,
          getPhysicalStatValue,
          getAffinityMultiplier: getAffinityMultiplier,
          getItemBorderCol: getItemBorderCol,
          getCraftSkillBonus: getCraftSkillBonus,
          getCraftSkillCap: getCraftSkillCap,
          getCharismaDiscount: getCharismaDiscount,
          getReputationDiscount: getReputationDiscount,
          getReputationTierName: getReputationTierName,
          getYearElement: getYearElement,
          getVariablesFromCraftingEntity: getVariablesFromCraftingEntity,
          getBonusAndChance: getBonusAndChance,
          getActualCraftingStat: getActualStat,
          evaluateCraftingCondition: evaluateCondition,
          getActionCost: getActionCost,
          getNextCondition: getNextCondition,
          completionBonusBuffName: COMPLETION_BONUS_BUFF_NAME,
          defaultRecipeStats,
          defaultProgressState,
          t,
          tr,
          makeSave: async (filename: string) => {
            if (!window.__modSaveAPI) throw new Error('[Mod API] makeSave: no save is loaded');
            return window.__modSaveAPI.makeSave(filename);
          },
          loadSave: async (filename: string) => {
            if (!window.__modSaveAPI) throw new Error('[Mod API] loadSave: no save is loaded');
            return window.__modSaveAPI.loadSave(filename);
          },
          listSaves: async () => {
            if (!window.__modSaveAPI) throw new Error('[Mod API] listSaves: no save is loaded');
            return window.__modSaveAPI.listSaves();
          },
          showToast: (
            message: React.ReactNode,
            timeout?: number,
            style?: 'info' | 'success' | 'warning' | 'error',
            customStyle?: { bg?: string; border?: string; color?: string },
          ) => {
            if (typeof document !== 'undefined') {
              const handler = (
                window as unknown as {
                  __showToast?: (
                    message: React.ReactNode,
                    timeout: number,
                    style: 'info' | 'success' | 'warning' | 'error',
                    customStyle?: { bg?: string; border?: string; color?: string },
                  ) => void;
                }
              ).__showToast;
              handler?.(message, timeout ?? 3000, style ?? 'info', customStyle);
            }
          },
          determineCurrentScreen: determineCurrentScreen,
          getRegisteredKeybindValue: getRegisteredKeybindValue,
          getHasSaveLoaded: () => Boolean(window.hasRedux),
          getMaxQiDroplets: getMaxQiDroplets,
          shuffleArray: shuffleArray,
          randomInt: randomInt,
          capitalise: capitalise,
          generateChineseName: (sex?: 'male' | 'female') => generateChineseName(sex),
          getCharacterStats: getCharacterStats,
          getDestinies: getDestinies,
          getMasteryPoints: getMasteryPoints,
          getLifeSpan: getLifeSpan,
          getBattlesenseBonus: getBattlesenseBonus,
          calculatePower: calculatePower,
          getQiAbsorption: getQiAbsorption,
          getQiAbsorptionMultiplier: getQiAbsorptionMultiplier,
          getMountSpeed: getMountSpeed,
          getMoveSpeed: getMoveSpeed,
          getMoveSpeedMultiplier: getMoveSpeedMultiplier,
          getReadableMoveSpeed: getReadableMoveSpeed,
          getExplorationBonus: getExplorationBonus,
          getExplorationAmount: getExplorationAmount,
          getEffectivePillToxicity: getEffectivePillToxicity,
          getPillRealmPenalty: getPillRealmPenalty,
          getExpectedPhysicalStat: getExpectedPhysicalStat,
          getScaledStat: getScaledStat,
          itemsMatch: itemsMatch,
          getItemKey: getItemKey,
          findMatchingItem: findMatchingItem,
          compareItem: compareItem,
          groupItems: groupItems,
          groupItemsGrid: groupItemsGrid,
          groupRecipes: groupRecipes,
          getCharacterRelationship: getCharacterRelationship,
          getRelationshipArray: getRelationshipArray,
          getCurrentRelDef: getCurrentRelDef,
          getGiftInteraction: getGiftInteraction,
          getCharacterLocation: getCharacterLocation,
          getQiCondenseMultiplier: getQiCondenseMultiplier,
          getCondensationCost: getCondensationCost,
          canCondense: canCondense,
          discoverUnlockedLocations: discoverUnlockedLocations,
          getExplorationUnlockFlag: getExplorationUnlockFlag,
          playerToEnemyEntity: playerToEnemyEntity,
          maxRealm: maxRealm,
          createUpgradeMap: createUpgradeMap,
          createUpgradeMapSimple: createUpgradeMapSimple,
          createUpgradeMapStepped: createUpgradeMapStepped,
          create30PercentUpgradeMap: create30PercentUpgradeMap,
          createPowerUpgradeMap: createPowerUpgradeMap,
          createScalingUpgradeMap: createScalingUpgradeMap,
          createDamageUpgradeMap: createDamageUpgradeMap,
          createHealingUpgradeMap: createHealingUpgradeMap,
          createBarrierUpgradeMap: createBarrierUpgradeMap,
          createTemporaryHealthUpgradeMap: createTemporaryHealthUpgradeMap,
          createStacksUpgradeMap: createStacksUpgradeMap,
          createCleanseUpgradeMap: createCleanseUpgradeMap,
          createStacksInflictedUpgradeMap: createStacksInflictedUpgradeMap,
          createCostUpgradeMap: createCostUpgradeMap,
          createRequirementUpgradeMap: createRequirementUpgradeMap,
          createMaxIncreaseUpgradeMap: createMaxIncreaseUpgradeMap,
          createSingleTierMastery: createSingleTierMastery,
          createRoundBuffMap: createRoundBuffMap,
          createStackingRoundBuffMap: createStackingRoundBuffMap,
          createFullKindMap: createFullKindMap,
          createCraftingUpgradeMap: craftingMasteryUpgradeMaps.createUpgradeMap,
          createCraftingUpgradeMapSimple: craftingMasteryUpgradeMaps.createUpgradeMapSimple,
          createCraftingUpgradeMapStepped: craftingMasteryUpgradeMaps.createUpgradeMapStepped,
          createCraftingPowerUpgradeMap: craftingMasteryUpgradeMaps.createPowerUpgradeMap,
          createCraftingPerfectionUpgradeMap: craftingMasteryUpgradeMaps.createPerfectionUpgradeMap,
          createCraftingCompletionUpgradeMap: craftingMasteryUpgradeMaps.createCompletionUpgradeMap,
          createCraftingPoolUpgradeMap: craftingMasteryUpgradeMaps.createPoolUpgradeMap,
          createCraftingStabilityUpgradeMap: craftingMasteryUpgradeMaps.createStabilityUpgradeMap,
          createCraftingStacksUpgradeMap: craftingMasteryUpgradeMaps.createStacksUpgradeMap,
          createCraftingCostUpgradeMap: craftingMasteryUpgradeMaps.createCostUpgradeMap,
          createCraftingMaxIncreaseUpgradeMap:
            craftingMasteryUpgradeMaps.createMaxIncreaseUpgradeMap,
          expandTooltipTags: expandTooltipTags,
          expandTooltipTemplate: expandTooltipTemplate,
          parseTooltipLine: parseTooltipLine,
          initCombat: initCombat,
          beginRound: beginRound,
          advanceRound: advanceRound,
          advanceRoundBurst: advanceRoundBurst,
          cloneCombatState: cloneCombatState,
          dropRenderOutput: dropRenderOutput,
          getAvailableAutoUseItems: getAvailableAutoUseItems,
          consumeAutoUseItems: consumeAutoUseItems,
          withAssessmentObserver: withAssessmentObserver,
          initialisePlayerCombatEquipment: initialisePlayerCombatEquipment,
          updatePlayerStanceFromRule: updatePlayerStanceFromRule,
        },
        ui: {
          overrideInventory: (config) => {
            const unregister = modInventoryOverrideRegistry.register(modName, config);
            writeModOutput('inventory', 'ui', 'Inventory Override Registered', 'WidgetsOutlined');
            return unregister;
          },
        },
        hooks: {
          onItemAction: (kind, interceptor) => {
            const unregister = modHooksRegistry.registerOnItemAction(kind, interceptor);
            writeModOutput('onItemAction', 'hook', 'Hook Registered', 'WebhookOutlined');
            return unregister;
          },
          onCreatePlayerCombatEntity: (interceptor) => {
            const unsubscribe = modHooksRegistry.registerOnCreatePlayerCombatEntity(interceptor);
            writeModOutput(
              'onCreatePlayerCombatEntity',
              'hook',
              'Hook Registered',
              'WebhookOutlined',
            );
            return unsubscribe;
          },
          onCreatePlayerCraftingEntity: (interceptor) => {
            const unsubscribe = modHooksRegistry.registerOnCreatePlayerCraftingEntity(interceptor);
            writeModOutput(
              'onCreatePlayerCraftingEntity',
              'hook',
              'Hook Registered',
              'WebhookOutlined',
            );
            return unsubscribe;
          },
          onBeforeCraft: (interceptor) => {
            const unsubscribe = modHooksRegistry.registerOnBeforeCraft(interceptor);
            writeModOutput('onBeforeCraft', 'hook', 'Hook Registered', 'WebhookOutlined');
            return unsubscribe;
          },
          onCreateEnemyCombatEntity: (interceptor) => {
            const unsubscribe = modHooksRegistry.registerOnCreateEnemyCombatEntity(interceptor);
            writeModOutput(
              'onCreateEnemyCombatEntity',
              'hook',
              'Hook Registered',
              'WebhookOutlined',
            );
            return unsubscribe;
          },
          onDeriveRecipeDifficulty: (interceptor) => {
            const unsubscribe = modHooksRegistry.registerOnDeriveRecipeDifficulty(interceptor);
            writeModOutput(
              'onDeriveRecipeDifficulty',
              'hook',
              'Hook Registered',
              'WebhookOutlined',
            );
            return unsubscribe;
          },
          onModifyRecipeIngredients: (interceptor) => {
            const unsubscribe = modHooksRegistry.registerOnModifyRecipeIngredients(interceptor);
            writeModOutput(
              'onModifyRecipeIngredients',
              'hook',
              'Hook Registered',
              'WebhookOutlined',
            );
            return unsubscribe;
          },
          onCompleteCombat: (interceptor) => {
            const unsubscribe = modHooksRegistry.registerOnCompleteCombat(interceptor);
            writeModOutput('onCompleteCombat', 'hook', 'Hook Registered', 'WebhookOutlined');
            return unsubscribe;
          },
          onCompleteTournament: (interceptor) => {
            const unsubscribe = modHooksRegistry.registerOnCompleteTournament(interceptor);
            writeModOutput('onCompleteTournament', 'hook', 'Hook Registered', 'WebhookOutlined');
            return unsubscribe;
          },
          onCompleteDualCultivation: (interceptor) => {
            const unsubscribe = modHooksRegistry.registerOnCompleteDualCultivation(interceptor);
            writeModOutput(
              'onCompleteDualCultivation',
              'hook',
              'Hook Registered',
              'WebhookOutlined',
            );
            return unsubscribe;
          },
          onCompleteCrafting: (interceptor) => {
            const unsubscribe = modHooksRegistry.registerOnCompleteCrafting(interceptor);
            writeModOutput('onCompleteCrafting', 'hook', 'Hook Registered', 'WebhookOutlined');
            return unsubscribe;
          },
          onCompleteAuction: (interceptor) => {
            const unsubscribe = modHooksRegistry.registerOnCompleteAuction(interceptor);
            writeModOutput('onCompleteAuction', 'hook', 'Hook Registered', 'WebhookOutlined');
            return unsubscribe;
          },
          onCompleteStoneCutting: (interceptor) => {
            const unsubscribe = modHooksRegistry.registerOnCompleteStoneCutting(interceptor);
            writeModOutput('onCompleteStoneCutting', 'hook', 'Hook Registered', 'WebhookOutlined');
            return unsubscribe;
          },
          onEventDropItem: (interceptor) => {
            const unsubscribe = modHooksRegistry.registerOnEventDropItem(interceptor);
            writeModOutput('onEventDropItem', 'hook', 'Hook Registered', 'WebhookOutlined');
            return unsubscribe;
          },
          onGenerateExploreEvents: (interceptor) => {
            const unsubscribe = modHooksRegistry.registerOnGenerateExploreEvents(interceptor);
            writeModOutput('onGenerateExploreEvents', 'hook', 'Hook Registered', 'WebhookOutlined');
            return unsubscribe;
          },
          onCalculateDamage: (interceptor) => {
            const unsubscribe = modHooksRegistry.registerOnCalculateDamage(interceptor);
            writeModOutput('onCalculateDamage', 'hook', 'Hook Registered', 'WebhookOutlined');
            return unsubscribe;
          },
          onLocationEnter: (interceptor) => {
            const unsubscribe = modHooksRegistry.registerOnLocationEnter(interceptor);
            writeModOutput('onLocationEnter', 'hook', 'Hook Registered', 'WebhookOutlined');
            return unsubscribe;
          },
          onLootDrop: (interceptor) => {
            const unsubscribe = modHooksRegistry.registerOnLootDrop(interceptor);
            writeModOutput('onLootDrop', 'hook', 'Hook Registered', 'WebhookOutlined');
            return unsubscribe;
          },
          onAdvanceDay: (interceptor) => {
            const unsubscribe = modHooksRegistry.registerOnAdvanceDay(interceptor);
            writeModOutput('onAdvanceDay', 'hook', 'Hook Registered', 'WebhookOutlined');
            return unsubscribe;
          },
          onAdvanceMonth: (interceptor) => {
            const unsubscribe = modHooksRegistry.registerOnAdvanceMonth(interceptor);
            writeModOutput('onAdvanceMonth', 'hook', 'Hook Registered', 'WebhookOutlined');
            return unsubscribe;
          },
          onBeforeCombat: (interceptor) => {
            const unsubscribe = modHooksRegistry.registerOnBeforeCombat(interceptor);
            writeModOutput('onBeforeCombat', 'hook', 'Hook Registered', 'WebhookOutlined');
            return unsubscribe;
          },
          onConsumeItem: (interceptor) => {
            const unsubscribe = modHooksRegistry.registerOnConsumeItem(interceptor);
            writeModOutput('onConsumeItem', 'hook', 'Hook Registered', 'WebhookOutlined');
            return unsubscribe;
          },
          onReduxAction: (interceptor) => {
            const unsubscribe = modHooksRegistry.registerOnReduxAction(interceptor);
            writeModOutput('onReduxAction', 'hook', 'Hook Registered', 'WebhookOutlined');
            return unsubscribe;
          },
          onReduxActionPayload: (interceptor) => {
            const unsubscribe = modHooksRegistry.registerOnReduxActionPayload(interceptor);
            writeModOutput('onReduxActionPayload', 'hook', 'Hook Registered', 'WebhookOutlined');
            return unsubscribe;
          },
          onDeriveEquipmentUpgradeRequirement: (interceptor) => {
            const unsubscribe =
              modHooksRegistry.registerOnDeriveEquipmentUpgradeRequirement(interceptor);
            writeModOutput(
              'onDeriveEquipmentUpgradeRequirement',
              'hook',
              'Hook Registered',
              'WebhookOutlined',
            );
            return unsubscribe;
          },
          onCompleteEquipmentUpgrade: (interceptor) => {
            const unsubscribe = modHooksRegistry.registerOnCompleteEquipmentUpgrade(interceptor);
            writeModOutput(
              'onCompleteEquipmentUpgrade',
              'hook',
              'Hook Registered',
              'WebhookOutlined',
            );
            return unsubscribe;
          },
          onDeriveEquipmentReforgeRequirement: (interceptor) => {
            const unsubscribe =
              modHooksRegistry.registerOnDeriveEquipmentReforgeRequirement(interceptor);
            writeModOutput(
              'onDeriveEquipmentReforgeRequirement',
              'hook',
              'Hook Registered',
              'WebhookOutlined',
            );
            return unsubscribe;
          },
          onCompleteEquipmentReforge: (interceptor) => {
            const unsubscribe = modHooksRegistry.registerOnCompleteEquipmentReforge(interceptor);
            writeModOutput(
              'onCompleteEquipmentReforge',
              'hook',
              'Hook Registered',
              'WebhookOutlined',
            );
            return unsubscribe;
          },
          onDeriveEquipmentReharmonizeRequirement: (interceptor) => {
            const unsubscribe =
              modHooksRegistry.registerOnDeriveEquipmentReharmonizeRequirement(interceptor);
            writeModOutput(
              'onDeriveEquipmentReharmonizeRequirement',
              'hook',
              'Hook Registered',
              'WebhookOutlined',
            );
            return unsubscribe;
          },
          onCompleteEquipmentReharmonize: (interceptor) => {
            const unsubscribe =
              modHooksRegistry.registerOnCompleteEquipmentReharmonize(interceptor);
            writeModOutput(
              'onCompleteEquipmentReharmonize',
              'hook',
              'Hook Registered',
              'WebhookOutlined',
            );
            return unsubscribe;
          },
          onNewGame: (interceptor) => {
            const unsubscribe = modHooksRegistry.registerOnNewGame(interceptor);
            writeModOutput('onNewGame', 'hook', 'Hook Registered', 'WebhookOutlined');
            return unsubscribe;
          },
          onGameLoad: (interceptor) => {
            const unsubscribe = modHooksRegistry.registerOnGameLoad(interceptor);
            writeModOutput('onGameLoad', 'hook', 'Hook Registered', 'WebhookOutlined');
            return unsubscribe;
          },
          onDeleteCharacter: (interceptor) => {
            const unsubscribe = modHooksRegistry.registerOnDeleteCharacter(interceptor);
            writeModOutput('onDeleteCharacter', 'hook', 'Hook Registered', 'WebhookOutlined');
            return unsubscribe;
          },
          onCombatBeforeStep: (interceptor) => {
            const unsubscribe = modHooksRegistry.registerOnCombatBeforeStep(interceptor);
            writeModOutput('onCombatBeforeStep', 'hook', 'Hook Registered', 'WebhookOutlined');
            return unsubscribe;
          },
          onCombatAfterStep: (interceptor) => {
            const unsubscribe = modHooksRegistry.registerOnCombatAfterStep(interceptor);
            writeModOutput('onCombatAfterStep', 'hook', 'Hook Registered', 'WebhookOutlined');
            return unsubscribe;
          },
          onCombatRoundStart: (interceptor) => {
            const unsubscribe = modHooksRegistry.registerOnCombatRoundStart(interceptor);
            writeModOutput('onCombatRoundStart', 'hook', 'Hook Registered', 'WebhookOutlined');
            return unsubscribe;
          },
          onCombatRoundEnd: (interceptor) => {
            const unsubscribe = modHooksRegistry.registerOnCombatRoundEnd(interceptor);
            writeModOutput('onCombatRoundEnd', 'hook', 'Hook Registered', 'WebhookOutlined');
            return unsubscribe;
          },
        },
        injectUI: (slotName, generator) => {
          modUIRegistry.register(slotName, generator);
          writeModOutput(slotName, 'ui', 'UI Registered', 'WidgetsOutlined');
        },
        subscribe: (listener) => {
          return subscribeToStore(() => {
            try {
              listener();
            } finally {
              invalidatePlayerEntityCaches();
            }
          });
        },
        getGameStateSnapshot: () => {
          return getStoreSnapshot() as RootState;
        },
        combat: {
          getCombatState: getModCombatState,
          setCombatState: (state: CurrentCombatState): void => {
            setCombatState(state);
          },
          getCombatLog: (): CombatLogEntry[] => {
            // Resolve each message to a plain string so the mod-facing log keeps the
            // string contract (combat now stores deferred Translatables internally).
            return structuredClone(
              Array.from(getCurrentCombatLog(), (entry) => ({ ...entry, message: t(entry.message) })),
            );
          },
          isInCombat: (): boolean => {
            return isInCombat();
          },
        },
        components: modStaticComponents,
      };

      window.modAPI = modAPI;
      window.React = React;
      window.ReactDOM = ReactDOM;
      window.MaterialUI = MUI;
      window.MaterialUIIcons = MuiIcons;

      const script = document.createElement('script');
      script.append(processedContent);
      try {
        document.head.appendChild(script);
      } finally {
        // Also cover direct edits through the mod's gameData catalogs.
        invalidatePlayerEntityCaches();
      }

      // Retrieve the mod functions
      const mod = window.AFNMMod;
      if (!mod) {
        throw new Error('Mod failed to load correctly');
      }

      const metadata = mod.getMetadata();
      console.log('Mod metadata: ', metadata);

      // Track whether the mod targets a newer version of the game.
      // We still try to load it — only flag the version mismatch if loading fails.
      modGameVersion = metadata.gameVersion;
      if (metadata.gameVersion && appVersion) {
        try {
          const modVersion = normalizeVersion(metadata.gameVersion);
          const currentVersion = normalizeVersion(appVersion);
          if (compare(modVersion, currentVersion, '>')) {
            isFutureVersion = true;
            console.warn(
              `Mod targets game version ${metadata.gameVersion} (newer than ${appVersion}). Attempting to load anyway.`,
            );
          }
        } catch {
          console.warn('Could not compare mod gameVersion:', metadata.gameVersion);
        }
      }

      // Clean up global namespace
      Reflect.deleteProperty(window, 'AFNMMod');
      document.head.removeChild(script);

      // The mod may have added or changed locations/buildings, so rebuild the
      // altar reward registry from the current location list.
      rebuildAltarRewards(locations);

      console.log('Mod loaded successfully!');
      console.log('------------------------------');

      return { success: true, metadata, output: modOutput, extractedPath };
    } catch (err) {
      const error = err instanceof Error ? err : new Error(String(err));
      const versionNote = isFutureVersion
        ? ` This mod was built for game version ${modGameVersion}, which is newer than your current version. Please update your game, or subscribe to the Patreon to access the latest builds.`
        : '';
      writeModOutput(
        'Error loading mod: ',
        'error',
        'Error',
        'ErrorOutlined',
        error.message + versionNote,
        error.stack,
      );
      console.error('Error loading mod: ', err);
      console.log('------------------------------');

      return { success: false, output: modOutput };
    }
  }

  const startLoadingMods = async (configEntries: ModConfigEntry[]) => {
    // Filter to only enabled mods, in the order specified
    const enabledEntries = configEntries.filter((e) => e.enabled);

    if (enabledEntries.length === 0) {
      console.log('No mods enabled');
      return;
    }

    // Create ModInfo array for enabled mods
    const enabledModInfos: ModInfo[] = enabledEntries.map((entry) => ({
      path: entry.path,
      name: entry.path.split(/[/\\]/).pop()?.replace('.zip', '') || 'Unknown',
      displayName: entry.displayName,
      isWorkshop: workshopModPaths.has(entry.path),
      status: 'pending',
    }));

    setModInfos(enabledModInfos);
    setLoadedMods([]);
    setShowModLoad(true);

    // Step 4: Load each mod one by one
    const loaded: LoadedModEntry[] = [];
    const failed: { modName: string; output: ModLogEntry[] }[] = [];

    for (let i = 0; i < enabledModInfos.length; i++) {
      const modInfo = enabledModInfos[i];

      // Update status to extracting
      setModInfos((prev) =>
        prev.map((info, idx) => (idx === i ? { ...info, status: 'extracting' } : info)),
      );

      // Small delay to show the extracting state
      await new Promise((resolve) => setTimeout(resolve, 100));

      // Update status to loading
      setModInfos((prev) =>
        prev.map((info, idx) => (idx === i ? { ...info, status: 'loading' } : info)),
      );

      // Load the mod
      const result = await extractAndLoadMod(
        modInfo.path,
        modInfo.name,
        modInfo.displayName ?? modInfo.name,
      );

      if (result.success && result.metadata) {
        const entry: LoadedModEntry = {
          ...result.metadata,
          modName: modInfo.name,
          displayName: modInfo.displayName,
          isWorkshop: modInfo.isWorkshop,
          output: result.output,
        };
        loaded.push(entry);
        setLoadedMods((prev) => [...prev, entry]);

        // Persist author and version to config so Mod Manager can display them
        updateModConfigMetadata(modInfo.path, {
          author: result.metadata.author?.name,
          version: result.metadata.version,
        });

        // Update status to loaded
        setModInfos((prev) =>
          prev.map((info, idx) =>
            idx === i
              ? {
                  ...info,
                  status: 'loaded',
                  metadata: result.metadata,
                  output: result.output,
                }
              : info,
          ),
        );
      } else {
        failed.push({ modName: modInfo.name, output: result.output });

        // Update status to failed
        setModInfos((prev) =>
          prev.map((info, idx) =>
            idx === i
              ? {
                  ...info,
                  status: 'failed',
                  error: result.output.map((entry) => entry.message).join('\n'),
                  output: result.output,
                }
              : info,
          ),
        );
      }
    }

    setFailedMods(failed);

    // Step 5: Clean up unused mod folders (use configEntries directly, not React state)
    const allModNames = configEntries.map((entry) => {
      const modFileName = entry.path.split(/[/\\]/).pop()?.replace('.zip', '') || 'Unknown';
      return modFileName;
    });

    await window.myFS?.cleanupUnusedModFolders?.(allModNames);

    // Auto-close the dialog if all mods loaded successfully
    if (failed.length === 0) {
      setShowModLoad(false);
    }
  };

  const handleModManagerConfirm = (entries: ModConfigEntry[]) => {
    // Save the config
    saveModConfig({ mods: entries });

    // Hide mod manager and start loading
    setShowModManager(false);

    // Mods are not available in the demo. Continue without loading anything.
    if (isDemoMode) {
      return;
    }

    // Begin loading process
    startLoadingMods(entries);
  };

  const doLoadMods = async () => {
    try {
      // Step 1: Get all local mod paths
      const localModPaths = (await window.myFS?.readMods()) ?? [];
      console.log(`Found ${localModPaths.length} local mods`);

      // Step 2: Get Steam Workshop mods and find their zip files (only if Steam is ready)
      let workshopMods: WorkshopSubscription[] = [];
      const steamReady = await steamService.isReady();
      if (steamReady) {
        workshopMods = await steamService.getSubscribedItems();
        console.log(`Found ${workshopMods.length} Workshop mods`);
      } else {
        console.log('Steam not available, skipping Workshop mod loading');
      }

      // Get actual zip paths for workshop mods
      const workshopModsWithZips = await Promise.all(
        workshopMods.map(async (mod) => {
          const zipPath = await window.myFS.getModZip(mod.installPath);
          console.log(
            `Workshop mod ${mod.publishedFileId} - installPath: ${mod.installPath}, zipPath: ${zipPath}, isReady: ${zipPath !== null}`,
          );
          return {
            ...mod,
            zipPath: zipPath,
            isReady: zipPath !== null,
          };
        }),
      );

      // Collect all mod paths (both local and workshop)
      const discoveredPaths: string[] = [
        ...localModPaths,
        ...workshopModsWithZips.map((mod) => mod.zipPath || mod.installPath),
      ];

      // When Steam is not available (e.g. launching from exe directly), fall back to
      // previously saved mod paths so mods don't disappear between sessions.
      if (!steamReady) {
        const savedConfig = loadModConfig();
        // Only fall back to paths that still exist on disk
        const savedPathsToCheck = savedConfig.mods
          .map((m) => m.path)
          .filter((p) => !discoveredPaths.includes(p));
        // Check which ones actually exist on disk
        const existenceChecks = await Promise.all(
          savedPathsToCheck.map(async (p) => ({
            path: p,
            exists: (await window.myFS?.fileExists(p)) ?? false,
          })),
        );
        const filteredSavedPaths = existenceChecks
          .filter((check) => check.exists)
          .map((check) => check.path);
        if (filteredSavedPaths.length > 0) {
          console.log(
            `Steam not available, falling back to ${filteredSavedPaths.length} saved mod paths`,
          );
          discoveredPaths.push(...filteredSavedPaths);
        }
      }

      // Track which paths are from workshop
      const workshopPaths = new Set<string>();
      workshopModsWithZips.forEach((mod) => {
        const path = mod.zipPath || mod.installPath;
        workshopPaths.add(path);
      });

      setAllModPaths(discoveredPaths);
      setWorkshopModPaths(workshopPaths);

      // Step 3: Force-download any missing workshop mods, then wait for them
      const pendingWorkshopMods = workshopModsWithZips.filter((mod) => !mod.isReady);
      console.log(
        `Total workshop mods: ${workshopModsWithZips.length}, pending: ${pendingWorkshopMods.length}`,
      );

      if (pendingWorkshopMods.length > 0) {
        console.log(
          `Requesting download for ${pendingWorkshopMods.length} missing workshop mods...`,
        );

        // Trigger force download for each missing mod via Steam API
        for (const mod of pendingWorkshopMods) {
          try {
            const result = await steamService.downloadWorkshopItem(mod.publishedFileId, true);
            console.log(
              `Download request for workshop mod ${mod.publishedFileId} (${mod.title ?? 'unknown'}): ${result ? 'accepted' : 'failed'}`,
            );
          } catch (error) {
            console.error(
              `Failed to request download for workshop mod ${mod.publishedFileId}:`,
              error,
            );
          }
        }

        console.log(`Waiting for ${pendingWorkshopMods.length} workshop mods to download...`);

        let pollCount = 0;
        const maxPolls = 300; // 5 minutes max wait
        while (pendingWorkshopMods.some((mod) => !mod.isReady) && pollCount < maxPolls) {
          await new Promise((resolve) => setTimeout(resolve, 1000));
          pollCount++;

          // Check if pending mods now have zip files
          for (const mod of pendingWorkshopMods) {
            if (!mod.isReady) {
              try {
                // If installPath was empty (never downloaded), re-fetch subscribed items
                // to get the install path now that Steam may have downloaded it
                if (!mod.installPath) {
                  const freshItems = await steamService.getSubscribedItems();
                  const freshMod = freshItems.find(
                    (item) => item.publishedFileId === mod.publishedFileId,
                  );
                  if (freshMod?.installPath) {
                    mod.installPath = freshMod.installPath;
                    console.log(
                      `Workshop mod ${mod.publishedFileId} now has installPath: ${mod.installPath}`,
                    );
                  } else {
                    continue; // Still no install path, keep waiting
                  }
                }

                const zipPath = await window.myFS.getModZip(mod.installPath);
                if (zipPath) {
                  mod.zipPath = zipPath;
                  mod.isReady = true;
                  console.log(
                    `Workshop mod ${mod.publishedFileId} is now ready with zip: ${zipPath}`,
                  );

                  // Update discovered paths with actual zip path
                  const oldPath = mod.installPath;
                  const pathIndex = discoveredPaths.indexOf(oldPath);
                  if (pathIndex !== -1) {
                    discoveredPaths[pathIndex] = zipPath;
                  } else {
                    discoveredPaths.push(zipPath);
                  }
                  workshopPaths.delete(oldPath);
                  workshopPaths.add(zipPath);
                }
              } catch (error) {
                console.error('Error checking mod zip:', error);
              }
            }
          }
        }

        if (pollCount >= maxPolls) {
          const stillPending = pendingWorkshopMods.filter((mod) => !mod.isReady);
          console.warn(
            `Timed out waiting for ${stillPending.length} workshop mods to download: ${stillPending.map((m) => m.publishedFileId).join(', ')}`,
          );
        }
        console.log('All workshop mods are now ready!');
        setAllModPaths([...discoveredPaths]);
        setWorkshopModPaths(new Set(workshopPaths));
      }

      // Only show mod manager if we have mods
      if (discoveredPaths.length > 0) {
        // Build display name map from workshop mod titles
        const displayNames = new Map<string, string>();
        for (const mod of workshopModsWithZips) {
          const path = mod.zipPath || mod.installPath;
          if (mod.title) {
            displayNames.set(path, mod.title);
          }
        }

        // Load saved config and merge with discovered mods
        const savedConfig = loadModConfig();
        const mergedEntries = mergeModLists(
          discoveredPaths,
          savedConfig,
          displayNames,
          localModPaths,
        );

        setModConfigEntries(mergedEntries);
        setShowModManager(true);
      }
    } catch (error) {
      console.error('Error loading mods:', error);
    }
  };

  useEffect(() => {
    doLoadMods();
  }, []);

  useEffect(() => {
    window.myFS
      ?.readGlobalModFlags()
      .then((flags) => {
        if (flags && typeof flags === 'object') {
          setAllGlobalModFlags(flags);
        }
      })
      .catch((error) => {
        console.error('Error loading global mod flags:', error);
      });
  }, []);

  useEffect(() => {
    if (!showModLoad) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        setShowModLoad(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [showModLoad]);

  const contextValue: ModLoaderContextProps = useMemo(
    () => ({ loadedMods, failedMods: _failedMods, showModLoad, setShowModLoad }),
    [loadedMods, _failedMods, showModLoad],
  );

  return (
    <>
      <ModLoaderContext.Provider value={contextValue}>
        {props.children}

        {showModLoad && (
          <GameDialog
            id="mod-loader-loading"
            onClose={() => setShowModLoad(false)}
            width="md"
            removePad
            height="60vh"
          >
            <Box
              sx={{
                display: "flex",
                flexDirection: "column",
                height: "100%",
                p: 3
              }}>
              <Typography
                sx={{
                  fontSize: "200%",
                  textAlign: "center",
                  mb: 3,
                  fontWeight: 600
                }}>
                {t('Mod Loading')}
              </Typography>
              <Box
                sx={{
                  flexGrow: 1,
                  overflow: "auto"
                }}>
                <LoadedModsComponent playerComponent={PlayerComponent} />
              </Box>
            </Box>
          </GameDialog>
        )}
      </ModLoaderContext.Provider>
      {showModManager && (
        <ModManager
          modEntries={modConfigEntries}
          onConfirm={handleModManagerConfirm}
          workshopIds={workshopModPaths}
        />
      )}
    </>
  );
};

export default React.memo(ModLoaderContextProvider);
