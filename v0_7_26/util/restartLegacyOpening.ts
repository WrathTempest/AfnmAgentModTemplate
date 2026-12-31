import { configureStore } from '@reduxjs/toolkit';
import { cloneDeep } from 'lodash';
import { rootReducer, type RootState } from '../store';
import { defaultStart } from '../data/alternativeStarts/alternativeStarts';
import { tutorialComplete } from '../data/quests/questFlags';
import { festivalActive, festivalEnded } from '../data/tutorial/festivalFlags';
import { festivalLocationId } from '../data/locations/locationNames';
import { startingTreasures } from '../data/newGame';
import { statBirthBackgrounds } from '../data/statBirthBackgrounds';
import { physicalStatistics } from '../types/stat';
import type { Background } from '../types/background';
import { createInitialSectState } from '../store/slices/sectSlice';
import { setFlag } from '../store/slices/gameDataSlice';
import { launchNewGame } from './launchNewGame';

const openingRestarted = 'legacyOpeningRestarted';
const postBreakthroughTutorials = [
  'inventoryTutorial',
  'manualPavilionTutorial',
  'setStanceTutorial',
  'craftingTutorial',
  'missionHallTutorial',
  'exploreWorldTutorial',
  'masteryTutorial',
];

/** Inspect the original flags before other migrations complete removed tutorials. */
export const canRestartLegacyOpening = (state: RootState): boolean => {
  const flags = state.gameData.flags ?? {};
  if (
    !state.newGame.characterCreated ||
    flags[tutorialComplete] ||
    flags.tutorialReworkMigrated ||
    flags[openingRestarted] ||
    flags[festivalActive] !== undefined ||
    flags[festivalEnded] !== undefined ||
    state.location.visited.includes(festivalLocationId)
  ) {
    return false;
  }

  // Event 3 is Lu Gian's first follow-up after the breakthrough.
  for (let event = 3; event <= 8; event++) {
    if (flags[`newGameEvent${event}Started`]) return false;
  }
  for (const tutorial of postBreakthroughTutorials) {
    if (
      flags[tutorial] ||
      flags[tutorial + 'Started'] ||
      flags[tutorial + 'Completed'] ||
      state.tutorial.currentTutorial?.name === tutorial
    ) {
      return false;
    }
  }
  return (
    !flags.luGianReturnToSectTutorial && !flags.missionCompleted && !flags.firstMountainUnlocked
  );
};

/** Rebuild an early legacy save and enter the festival using normal new-game actions. */
export const restartLegacyOpening = (
  state: RootState,
  version: string,
  originalState: RootState = state,
): RootState | undefined => {
  if (!canRestartLegacyOpening(originalState)) return undefined;

  const fresh = cloneDeep(rootReducer(undefined, { type: '@@INIT' }));
  fresh.newGame = { ...fresh.newGame, ...cloneDeep(state.newGame), characterCreated: false };
  const backgrounds: (Background | undefined)[] = cloneDeep([
    state.newGame.birthBackground ??
      statBirthBackgrounds.find((background) =>
        state.player.player.background.includes(background.name),
      ),
    state.newGame.childBackground,
    state.newGame.teenBackground ??
      startingTreasures.find((treasure) => state.player.player.background.includes(treasure.name)),
  ]);
  // Undo recorded grants so applying the original backgrounds does not double their stats.
  const startingStats = { ...state.player.player.physicalStats };
  for (const stat of physicalStatistics) {
    for (const background of backgrounds)
      startingStats[stat] -= background?.physicalStats?.[stat] ?? 0;
    for (const breakthrough of Object.values(state.breakthrough.previous)) {
      startingStats[stat] -= breakthrough?.physicalStats?.[stat] ?? 0;
    }
  }
  fresh.mod.activeMods = cloneDeep(state.mod.activeMods);
  fresh.version.version = version;
  fresh.gameData.flags = {};
  fresh.sect = createInitialSectState();

  const store = configureStore({
    reducer: rootReducer,
    preloadedState: fresh,
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware({ serializableCheck: false, immutableCheck: false }),
  });
  store.dispatch(
    launchNewGame({
      newGame: fresh.newGame,
      startingStats,
      backgrounds,
      selectedStart: defaultStart,
      skipTutorial: false,
    }),
  );
  store.dispatch(setFlag({ flag: openingRestarted, value: 1 }));
  return store.getState();
};
