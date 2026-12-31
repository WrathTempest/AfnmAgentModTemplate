import { realmCalendarDay } from './realmMetrics';
import { cloneDeep } from 'lodash';
import type { AppThunk } from '../store';
import type { NewGameState } from '../types/reduxState';
import type { NewGameIntent } from '../types/mod';
import type { AlternativeStart } from '../types/alternativeStart';
import type { Background, Item, KnownCraftingTechnique, PlayerEntity } from '../types';
import type { StartingStats } from './newGamePointBuy';
import { t } from './translation';
import { resetPlayerHp } from './resetPlayerHp';
import { applyBackgroundItem } from './applyBackgroundItem';
import { aeiMaUnlocked } from '../data/characters/aeiMa/aeiMaFlags';
import { luGianReturnToSectTutorial } from '../data/characters/luGian';
import { piLipUnlocked } from '../data/characters/piLip/piLipFlags';
import { newGameActions } from '../data/crafting/newGameActions';
import { heavenTouched } from '../data/destinies/heavenTouched';
import { outerDiscipleUniformMap } from '../data/items/clothing/outerDiscipleUniform';
import { fruitIMap } from '../data/items/fruit/fruits';
import { trueAwakeningPill } from '../data/items/pills/trueAwakeningPill';
import { firstMountainUnlocked } from '../data/locations/sect/firstMountain';
import { gatheringLocationsUnlocked } from '../data/locations/sect/nineMountainSect';
import {
  potentialAcquired,
  tutorialComplete,
  tutorialCompleteMonth,
} from '../data/quests/questFlags';
import { tieOfFateI } from '../data/quests/tieOfFate';
import { trialsOfWorthinessQuest } from '../data/quests/trialsOfWorthinessQuest';
import {
  qiBlock,
  qiFocus,
  qiHardening,
  qiPunch,
  qiRecovery,
} from '../data/techniques/none/newGame';
import { skipOpeningTutorials } from '../data/tutorial/tutorials';
import { addMetric } from './playerMetrics';
import { markCharacterCreated } from '../store/slices/newGameSlice';
import { advanceDays, updateCalendar } from '../store/slices/calendarSlice';
import { advanceCharactersMonth } from '../store/slices/charactersSlice';
import { cleanupCombat } from '../store/slices/combatSlice';
import { endEvent, startEvent } from '../store/slices/event/eventSlice';
import { setFlag } from '../store/slices/gameDataSlice';
import {
  addFavour,
  addItem,
  addMoney,
  addRecipe,
  setFavoriteItems,
} from '../store/slices/inventorySlice';
import { changeCurrentLocation } from '../store/slices/locationSlice';
import { addCraftingTechnique, addTechnique, updatePlayer } from '../store/slices/playerSlice';
import { addQuest } from '../store/slices/questSlice';
import { navigate } from '../store/slices/screenSlice';
import { clearTutorial } from '../store/slices/tutorialSlice';
import { modHooksRegistry } from '../mod/modHooks';
import { peersGuidance } from '../data/quests/peersGuidance';

export const createStartingPlayer = (
  newGame: NewGameState,
  startingStats: StartingStats,
): PlayerEntity => {
  const affinity = newGame.childBackground?.spiritualRoot ?? 0;
  return {
    imageId: newGame.imageId,
    customImagePath: newGame.customImagePath,
    customImages: newGame.customImages,
    realm: 'mundane',
    realmProgress: 'Late',
    qi: 500,
    hp: 0,
    sex: newGame.sex,
    forename: newGame.forename.trim(),
    surname: newGame.surname.trim(),
    physicalStats: { ...startingStats },
    socialStats: {
      charisma: 0,
      lifespan: 90,
      age: 18,
      battlesense: 0,
      craftskill: 0,
      artefactslots: 1,
      talismanslots: 1,
      condenseEfficiency: 0,
      pillsPerRound: 1,
      pillReplication: 0,
    },
    affinities: {
      weapon: affinity,
      blood: affinity,
      fist: affinity,
      celestial: affinity,
      cloud: affinity,
      blossom: affinity,
      none: 0,
    },
    reputation: {},
    stances: [
      {
        name: t('Punch', undefined, 'stance'),
        autoName: true,
        techniques: [qiPunch.name, qiPunch.name],
        stanceRule: { kind: 'rotation', position: 0 },
      },
      {
        name: t('Punch More'),
        autoName: true,
        techniques: [qiPunch.name, qiPunch.name],
        stanceRule: { kind: 'rotation', position: 1 },
      },
    ],
    clothing: undefined,
    talismans: [],
    artefacts: [],
    cauldron: undefined,
    flame: undefined,
    craftingLoadout: newGameActions.map((e) => e.name),
    craftingTechniques: newGameActions.map((e): KnownCraftingTechnique => ({
      technique: e.name,
    })),
    destiny: [],
    background: [],
    mount: undefined,
    knownTechniques: [
      { name: qiPunch.name },
      { name: qiBlock.name },
      { name: qiRecovery.name },
      { name: qiFocus.name },
      { name: qiHardening.name },
    ],
  };
};

interface LaunchNewGameOptions {
  newGame: NewGameState;
  startingStats: StartingStats;
  backgrounds: (Background | undefined)[];
  selectedStart: AlternativeStart;
  skipTutorial: boolean;
}

export const launchNewGame =
  ({
    newGame,
    startingStats,
    backgrounds,
    selectedStart,
    skipTutorial,
  }: LaunchNewGameOptions): AppThunk<PlayerEntity> =>
  (dispatch, getState) => {
    let player = createStartingPlayer(newGame, startingStats);

    // Collect all background contributions without dispatching anything
    const bgItems: { name: string; stacks?: number }[] = [];
    const bgFavoriteItemKeys: string[] = [];
    const bgTechniques: string[] = [];
    const bgCraftingActions: string[] = [];
    const bgFlags: Record<string, number> = {};
    let bgMoney = 0;
    let bgFavour = 0;

    const collectItem = (item: Item) => {
      const routed = applyBackgroundItem(player, item);
      if (!routed.equipped) {
        bgItems.push({ ...item });
        if (routed.inventoryKey) bgFavoriteItemKeys.push(routed.inventoryKey);
      } else if ((item.stacks ?? 1) > 1) {
        bgItems.push({ ...item, stacks: (item.stacks ?? 1) - 1 });
      }
      if (item.hiddenPotential) bgFlags[potentialAcquired] = 1;
    };

    for (const background of backgrounds) {
      if (background?.name) {
        player.background.push(background.name);
      }
      if (background?.physicalStats) {
        for (const entry of Object.entries(background.physicalStats)) {
          player.physicalStats[entry[0]] += entry[1] ?? 0;
        }
      }

      if (background?.socialStats) {
        for (const entry of Object.entries(background.socialStats)) {
          player.socialStats[entry[0]] += entry[1] ?? 0;
        }
      }

      if (background?.reputation) {
        for (const entry of Object.entries(background.reputation)) {
          player.reputation[entry[0]] = entry[1];
        }
      }

      if (background?.items) {
        for (const item of background.items) collectItem(item);
      }

      if (background?.spiritStones) bgMoney += background.spiritStones;
      if (background?.sectFavour) bgFavour += background.sectFavour;

      if (background?.techniques) {
        for (const technique of background.techniques) {
          bgTechniques.push(technique);
        }
      }

      if (background?.destinies) {
        for (const destiny of background.destinies) {
          player.destiny.push(destiny.name);
        }
      }

      if (background?.flags) {
        for (const { flag, value } of background.flags) {
          bgFlags[flag] = value;
        }
      }

      if (background?.craftingActions) {
        for (const action of background.craftingActions) {
          bgCraftingActions.push(action);
        }
      }
    }

    if (selectedStart.modifyPlayer) {
      player = selectedStart.modifyPlayer(player);
    }

    const legacySkip = skipTutorial && !selectedStart.skipOpeningEvent;

    const allFlags: Record<string, number> = { ...bgFlags };

    if (skipTutorial) {
      for (const tutorial of skipOpeningTutorials) {
        allFlags[tutorial.name] = 1;
        allFlags[tutorial.name + 'Started'] = 1;
        allFlags[tutorial.name + 'Completed'] = 1;
      }
    }

    if (legacySkip) {
      allFlags[piLipUnlocked] = 1;
      allFlags[aeiMaUnlocked] = 1;
      allFlags[tutorialCompleteMonth] = 1;
      allFlags[tutorialComplete] = 1;
      allFlags[firstMountainUnlocked] = 1;
      allFlags[gatheringLocationsUnlocked] = 1;
      allFlags[luGianReturnToSectTutorial] = 1;
    }

    const skipItems = legacySkip
      ? [trueAwakeningPill, outerDiscipleUniformMap.bodyForging, fruitIMap.fist]
      : [];

    // Build the full intent so mod hooks see everything, including background contributions
    const intent: NewGameIntent = {
      player,
      items: [...bgItems, ...skipItems, ...(selectedStart.startItems ?? [])],
      techniques: [
        qiPunch.name,
        qiBlock.name,
        ...bgTechniques,
        ...(selectedStart.startTechniques ?? []),
      ],
      recipes: [...(selectedStart.startRecipes ?? [])],
      destinies: [
        ...(legacySkip ? [heavenTouched.name] : []),
        ...(selectedStart.startDestinies ?? []),
      ],
      quests: [
        ...(legacySkip ? [tieOfFateI.name, trialsOfWorthinessQuest.name, peersGuidance.name] : []),
        ...(selectedStart.startQuests ?? []),
      ],
      money: bgMoney + (selectedStart.startMoney ?? 0),
      favour: bgFavour + (legacySkip ? 1000 : 0) + (selectedStart.startFavour ?? 0),
      flags: allFlags,
      craftingActions: [...newGameActions.map((e) => e.name), ...bgCraftingActions],
    };

    const onNewGameHooks = modHooksRegistry.getHooks().onNewGame;
    for (const interceptor of onNewGameHooks) {
      try {
        const result = interceptor(intent);
        if (result) {
          // Clone results before assigning to intent to handle frozen Immer states
          const cloned = cloneDeep(result);
          if (cloned.player !== undefined) intent.player = cloned.player;
          if (cloned.items !== undefined) intent.items = cloned.items;
          if (cloned.techniques !== undefined) intent.techniques = cloned.techniques;
          if (cloned.recipes !== undefined) intent.recipes = cloned.recipes;
          if (cloned.destinies !== undefined) intent.destinies = cloned.destinies;
          if (cloned.quests !== undefined) intent.quests = cloned.quests;
          if (cloned.money !== undefined) intent.money = cloned.money;
          if (cloned.favour !== undefined) intent.favour = cloned.favour;
          if (cloned.flags !== undefined) intent.flags = cloned.flags;
          if (cloned.craftingActions !== undefined) intent.craftingActions = cloned.craftingActions;
        }
      } catch (e) {
        console.error('[Mod API] onNewGame hook error:', e);
      }
    }

    // All dispatches happen here, after the intent is fully resolved
    if (selectedStart.startCalendar) {
      dispatch(updateCalendar({ ...selectedStart.startCalendar, events: [], resetFlags: [] }));
    }
    if (skipTutorial) {
      dispatch(clearTutorial());
      dispatch(endEvent());
      dispatch(cleanupCombat());
      dispatch(changeCurrentLocation(selectedStart.startLocation));
    }

    for (const item of intent.items) {
      dispatch(addItem({ name: item.name, stacks: item.stacks ?? 1 }));
    }

    if (bgFavoriteItemKeys.length > 0) {
      dispatch(setFavoriteItems(bgFavoriteItemKeys));
    }

    for (const technique of intent.techniques) {
      dispatch(addTechnique({ name: technique }));
    }

    for (const recipe of intent.recipes) {
      dispatch(addRecipe(recipe));
    }

    for (const action of intent.craftingActions) {
      dispatch(addCraftingTechnique(action));
    }

    for (const quest of intent.quests) {
      dispatch(addQuest(quest));
    }

    if (intent.money) dispatch(addMoney(intent.money));
    if (intent.favour) dispatch(addFavour(intent.favour));

    for (const [flag, value] of Object.entries(intent.flags)) {
      dispatch(setFlag({ flag, value }));
    }

    player = intent.player;
    for (const destiny of intent.destinies) {
      player.destiny.push(destiny);
    }

    resetPlayerHp(player, getState().characters, getState().breakthrough);

    dispatch(updatePlayer(player));
    dispatch(markCharacterCreated({
      realm: player.realm, enteredOn: realmCalendarDay(getState().calendar),
      playerName: [player.forename, player.surname].filter(Boolean).join(' '),
    }));

    addMetric('charactersCreatedByStart/' + selectedStart.name);
    addMetric('charactersCreatedByRealm/' + player.realm);
    if (skipTutorial) addMetric('openingsSkipped');

    if (skipTutorial && selectedStart.skipOpeningEvent) {
      dispatch(startEvent({ player, gameEvent: selectedStart.skipOpeningEvent }));
      dispatch(advanceCharactersMonth());
    } else if (legacySkip) {
      dispatch(advanceDays(7));
      dispatch(navigate('cultivation'));
    } else {
      dispatch(startEvent({ player, gameEvent: selectedStart.rootEvent }));
      dispatch(advanceCharactersMonth());
    }
    return player;
  };
