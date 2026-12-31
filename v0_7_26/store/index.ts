import { commitDebugState } from './debugState';
import { formationPuzzleHandoff } from './formationPuzzleHandoff';
import { diagnosticParameters, recordGameAction } from '../util/gameActionDiagnostics';
import { restoreRealmJourney } from '../util/realmMetrics';
import { activityMetricsMiddleware } from './activityMetrics';
import { commitBatchState } from './batchState';
import { initializeBatchReducer } from './batch';
import { battlePreparationStepsVersion } from '../battle/progressionFlags';
import {
  Action,
  ThunkAction,
  combineReducers,
  configureStore,
  freeze,
  isAction,
} from '@reduxjs/toolkit';
import calendarSlice from './slices/calendarSlice';
import battleSlice from './slices/battleSlice';
import combatSlice from './slices/combatSlice';
import craftingSlice from './slices/crafting/craftingSlice';
import eventSlice from './slices/event/eventSlice';
import gameDataSlice from './slices/gameDataSlice';
import inventorySlice from './slices/inventorySlice';
import playerSlice from './slices/playerSlice';
import questSlice from './slices/questSlice';
import { modHooksRegistry } from '../mod/modHooks';

import { useContext, useMemo, useRef, useState } from 'react';
import { DebouncedSaveManager } from '../util/debouncedSaveManager';
import auctionSlice from './slices/auctionSlice';
import breakthroughSlice from './slices/breakthroughSlice';
import charactersSlice from './slices/charactersSlice';
import herbFieldSlice from './slices/herbFieldSlice';
import locationSlice from './slices/locationSlice';
import mineSlice from './slices/mineSlice';
import mineViewportSlice from './slices/mineViewportSlice';
import monthSlice from './slices/monthSlice';
import mysticalRegionSlice from './slices/mysticalRegionSlice';
import expeditionSlice from './slices/expeditionSlice';
import newGameSlice from './slices/newGameSlice';
import screenSlice from './slices/screenSlice';
import selectedCharacterSlice from './slices/selectedCharacterSlice';
import selectedLocationSlice from './slices/selectedLocationSlice';
import tutorialSlice from './slices/tutorialSlice';
import versionSlice from './slices/versionSlice';
import worldMapViewportSlice from './slices/worldMapViewportSlice';
import worldShapingSlice, {
  initializeWorldShaping,
  worldDevelopmentBonuses,
} from './slices/worldShapingSlice';
import { ReduxActionLogContext } from '../components/contexts/redux/ReduxActionLogContext';
import tournamentSlice from './slices/tournamentSlice';
import houseSlice from './slices/houseSlice';
import modSlice from './slices/modSlice';
import dualCultivationSlice from './slices/dualCultivationSlice';
import guildSlice from './slices/guildSlice';
import stoneCuttingSlice from './slices/stoneCuttingSlice';
import fallenStarSlice from './slices/fallenStarSlice';
import characterUiPreferencesSlice from './slices/characterUiPreferencesSlice';
import soulShardDelveSlice from './slices/soulShardDelveSlice';
import formationPuzzleSlice from './slices/formationPuzzleSlice';
import researchSlice from './slices/researchSlice';
import sectSlice, { initializeSectState } from './slices/sectSlice';
import { SaveErrorContext } from '../components/contexts/saveError/SaveErrorContext';
import { syncAuthoredSectMembers } from '../data/sect/sectAuthoredMembers';
import { invalidatePlayerEntityCaches } from '../util/playerEntityCacheRevision';
import type { SaveLoadErrorDetails } from '../util/saveLoadError';
import { newGameTutorials } from '../data/tutorial/tutorials';
import { diaoShuMovesToWitheredBloomRuin, tapestryTranslated } from '../data/quests/questFlags';
import { realms } from '../types/realm';
import type { SectState } from '../types/sect';

const combinedReducer = combineReducers({
  gameData: gameDataSlice,
  gameEvent: eventSlice,
  combat: combatSlice,
  battles: battleSlice,
  player: playerSlice,
  calendar: calendarSlice,
  month: monthSlice,
  quests: questSlice,
  inventory: inventorySlice,
  crafting: craftingSlice,
  newGame: newGameSlice,
  breakthrough: breakthroughSlice,
  location: locationSlice,
  screen: screenSlice,
  herbField: herbFieldSlice,
  mine: mineSlice,
  tutorial: tutorialSlice,
  characters: charactersSlice,
  worldMapViewport: worldMapViewportSlice,
  worldShaping: worldShapingSlice,
  mineViewport: mineViewportSlice,
  version: versionSlice,
  selectedCharacter: selectedCharacterSlice,
  selectedLocation: selectedLocationSlice,
  auction: auctionSlice,
  mysticalRegion: mysticalRegionSlice,
  expedition: expeditionSlice,
  tournament: tournamentSlice,
  house: houseSlice,
  mod: modSlice,
  dualCultivation: dualCultivationSlice,
  guild: guildSlice,
  stoneCutting: stoneCuttingSlice,
  fallenStar: fallenStarSlice,
  characterUiPreferences: characterUiPreferencesSlice,
  soulShardDelve: soulShardDelveSlice,
  formationPuzzle: formationPuzzleSlice,
  research: researchSlice,
  sect: sectSlice,
});

// Keep the map and the copy read by breakthrough calculations in the same Redux update.
function withWorldBonuses(state: RootState, previous?: RootState['worldShaping']): RootState {
  const { player, breakthrough } = state;
  const worldShaping = initializeWorldShaping(
    state.worldShaping,
    player.player.realm,
    breakthrough.lifeFlourishing,
  );
  if (worldShaping.provinces === previous?.provinces) return state;
  const bonuses = worldDevelopmentBonuses(worldShaping);
  return { ...state, worldShaping, breakthrough: { ...breakthrough, worldShaping: { bonuses } } };
}

const reducer: typeof combinedReducer = (state, action) => {
  if (commitBatchState.match(action)) return action.payload;
  const next = combinedReducer(state, action);
  if (
    next.worldShaping.provinces === state?.worldShaping?.provinces &&
    next.player.player.realm === state?.player?.player.realm &&
    next.breakthrough.lifeFlourishing === state?.breakthrough?.lifeFlourishing
  )
    return next;
  return withWorldBonuses(next, state?.worldShaping);
};

// Export the combined root reducer so tests can build a store that runs the
// exact same reducers/thunks the app uses (the app store wraps this in
// `enhancedReducer` only to add mod hooks, which are inert when none are loaded).
export const rootReducer = reducer;

// Export RootState derived from the reducer
export type RootState = ReturnType<typeof combinedReducer>;

const cleanGeneratedSectName = (name: string): string => name.replaceAll('}}}', '');
const isGeneratedSectDiscipleId = (id: string): boolean => id.startsWith('nine-mountain-disciple-');

const migrateGeneratedSectNames = (sect: SectState): SectState => ({
  ...sect,
  disciples: sect.disciples.map((disciple) => {
    const forename = cleanGeneratedSectName(disciple.forename);
    const surname = cleanGeneratedSectName(disciple.surname);
    return forename === disciple.forename && surname === disciple.surname
      ? disciple
      : { ...disciple, forename, surname };
  }),
  missingDisciples: sect.missingDisciples?.map((missing) => {
    const forename = cleanGeneratedSectName(missing.disciple.forename);
    const surname = cleanGeneratedSectName(missing.disciple.surname);
    return forename === missing.disciple.forename && surname === missing.disciple.surname
      ? missing
      : { ...missing, disciple: { ...missing.disciple, forename, surname } };
  }),
  populationEvents: sect.populationEvents.map((event) => {
    if (!isGeneratedSectDiscipleId(event.discipleId)) return event;
    const discipleName = cleanGeneratedSectName(event.discipleName);
    return discipleName === event.discipleName ? event : { ...event, discipleName };
  }),
  services: sect.services?.map((service) => {
    if (
      service.assignedDiscipleName === undefined ||
      !service.assignedDiscipleId ||
      !isGeneratedSectDiscipleId(service.assignedDiscipleId)
    ) {
      return service;
    }
    const assignedDiscipleName = cleanGeneratedSectName(service.assignedDiscipleName);
    return assignedDiscipleName === service.assignedDiscipleName
      ? service
      : { ...service, assignedDiscipleName };
  }),
});

// Type assertion to ensure RootState matches the one defined in types/reduxState.ts
import type * as ReduxStateTypes from '../types/reduxState';
type AssertRootStateMatch = RootState extends ReduxStateTypes.RootState
  ? ReduxStateTypes.RootState extends RootState
    ? true
    : false
  : false;
const _assertRootStateMatch: AssertRootStateMatch = true; // This will error if types don't match

// Runtime caches we attach to CombatEntity / Buff for perf (see combatEntityHash,
// buffIndexes, preTriggerSnapshot). They're derived from other state, never user
// edited, and don't need to be persisted, diffed, or serializable-checked.
const COMBAT_CACHE_FIELDS = ['_cachedHash', '_buffIndexes', '_preTriggerSnapshot', '_staticHash'];

const _exampleStore = configureStore({
  reducer,
  middleware: (getDefaultMiddleware) => {
    return getDefaultMiddleware({
      serializableCheck: {
        ignoredActionPaths: COMBAT_CACHE_FIELDS,
        ignoredPaths: COMBAT_CACHE_FIELDS,
      },
      immutableCheck: { ignoredPaths: COMBAT_CACHE_FIELDS },
    });
  },
});

// RootState is now imported from types folder above
export type AppDispatch = typeof _exampleStore.dispatch;

export type AppThunk<ReturnType = void> = ThunkAction<
  ReturnType,
  RootState,
  unknown,
  Action<string>
>;

export interface SaveStore {
  store: ReturnType<typeof configureStore<RootState>>;
  saveManager: DebouncedSaveManager;
  loadedSave: string | undefined;
  /** True when the most recent load attempt for the active saveName failed. */
  loadFailed: boolean;
  loadError: SaveLoadErrorDetails | undefined;
}

// Enhanced reducer that handles state restoration
export const enhancedReducer = (
  state: RootState | undefined,
  action: { type: string; payload?: unknown; saveName?: string },
) => {
  if (commitDebugState.match(action)) return action.payload;
  if (commitBatchState.match(action)) return action.payload;
  if (action.type === 'RESTORE_STATE' && action.payload) {
    // Merge over initial state so slices added after the save was created get their defaults
    const initialState = reducer(undefined, { type: '@@INIT' });
    let mergedState = { ...initialState, ...(action.payload as object) };

    // Run onGameLoad hooks to allow mods to mutate the loaded state
    const gameLoadHooks = modHooksRegistry.getHooks().onGameLoad;
    if (gameLoadHooks.length > 0) {
      for (const hook of gameLoadHooks) {
        try {
          // Spread so a frozen hook result is still mutable below.
          const hookResult = hook(mergedState);
          mergedState = hookResult ? { ...mergedState, ...hookResult } : { ...mergedState };
        } catch (e) {
          console.error('[Mod] onGameLoad hook error:', e);
        }
      }
    }

    // Some saves use the Soul Transference display name as the realm ID.
    const savedRealm: string = mergedState.player.player.realm;
    if (savedRealm === 'soulTransference') {
      mergedState.player = {
        ...mergedState.player,
        player: { ...mergedState.player.player, realm: 'soulAscension' },
      };
    }

    mergedState.sect = {
      ...initialState.sect,
      ...mergedState.sect,
      authoredMembers: [...(mergedState.sect.authoredMembers ?? [])],
    };
    mergedState.sect = migrateGeneratedSectNames(mergedState.sect);
    mergedState.battles = { ...initialState.battles, ...mergedState.battles };
    const threadsOfRevelation = mergedState.quests.quests.find(
      (quest) => quest.name === 'Threads of Revelation',
    );
    if (
      threadsOfRevelation?.completed.includes(10) &&
      !mergedState.gameData.flags?.[tapestryTranslated] &&
      !mergedState.gameData.flags?.[diaoShuMovesToWitheredBloomRuin]
    ) {
      mergedState.gameData = {
        ...mergedState.gameData,
        flags: { ...mergedState.gameData.flags, [diaoShuMovesToWitheredBloomRuin]: 1 },
      };
    }
    // The preparation objectives were split without replaying completed deployment events.
    if (!mergedState.gameData.flags?.[battlePreparationStepsVersion]) {
      const questName = 'Your First Deployment';
      mergedState.quests = {
        ...mergedState.quests,
        quests: mergedState.quests.quests.map((quest) =>
          quest.name === questName
            ? {
                ...quest,
                completed: quest.completed.map((index) => (index >= 2 ? index + 1 : index)),
                seenUpTo: quest.seenUpTo >= 2 ? quest.seenUpTo + 1 : quest.seenUpTo,
              }
            : quest,
        ),
      };
      for (const event of [mergedState.gameEvent, mergedState.battles.eventStateSnapshot]) {
        if (event?.sourceQuest?.name === questName && event.sourceQuest.index >= 2) {
          const sourceQuest = { ...event.sourceQuest, index: event.sourceQuest.index + 1 };
          if (event === mergedState.gameEvent) mergedState.gameEvent = { ...event, sourceQuest };
          else mergedState.battles.eventStateSnapshot = { ...event, sourceQuest };
        }
      }
      mergedState.gameData = {
        ...mergedState.gameData,
        flags: { ...mergedState.gameData.flags, [battlePreparationStepsVersion]: 1 },
      };
    }
    syncAuthoredSectMembers(
      mergedState.sect,
      {
        year: mergedState.calendar.year,
        month: mergedState.calendar.month,
        day: mergedState.calendar.day,
      },
      mergedState.gameData.flags,
    );

    const legacyTutorialMigration = 'legacyNewGameTutorialsMigrated';
    const flags = mergedState.gameData.flags ?? {};
    const isPastOpening =
      realms.indexOf(mergedState.player.player.realm) >= realms.indexOf('meridianOpening');
    if (isPastOpening && !flags[legacyTutorialMigration]) {
      const updatedFlags = { ...flags, [legacyTutorialMigration]: 1 };
      let activeTutorialWasCompleted = false;
      for (const tutorial of newGameTutorials) {
        if (updatedFlags[tutorial.name + 'Completed']) continue;
        updatedFlags[tutorial.name] = 1;
        updatedFlags[tutorial.name + 'Started'] = 1;
        updatedFlags[tutorial.name + 'Completed'] = 1;
        if (mergedState.tutorial.currentTutorial?.name === tutorial.name) {
          activeTutorialWasCompleted = true;
        }
      }
      mergedState = {
        ...mergedState,
        gameData: { ...mergedState.gameData, flags: updatedFlags },
        ...(activeTutorialWasCompleted
          ? { tutorial: { ...mergedState.tutorial, currentTutorial: undefined, currentStep: 0 } }
          : {}),
      };
    }

    mergedState = withWorldBonuses(mergedState);
    invalidatePlayerEntityCaches();
    const realmJourney = restoreRealmJourney(mergedState, action.saveName);
    if (realmJourney !== mergedState.newGame.realmJourney) {
      mergedState.newGame = { ...mergedState.newGame, realmJourney };
    }
    // Restored JSON bypasses the slice reducers. Freeze it once so development
    // middleware can skip unchanged save data on every subsequent dispatch.
    return import.meta.env.DEV ? freeze(mergedState, true) : mergedState;
  }

  // Run payload interceptors before passing the action to the reducer.
  // Each interceptor may return a modified payload (including undefined) or null to drop the action.
  const payloadHooks = modHooksRegistry.getHooks().onReduxActionPayload;
  let currentPayload: unknown = action.payload;
  let dropped = false;
  if (payloadHooks.length > 0) {
    for (const hook of payloadHooks) {
      try {
        const result = hook(
          action.type,
          currentPayload,
          state ?? reducer(undefined, { type: '@@INIT' }),
        );
        if (result === null) {
          dropped = true;
          break;
        }
        // Any non-null return value (including undefined) replaces the payload.
        currentPayload = result;
      } catch (e) {
        console.error('[Mod] onReduxActionPayload hook error:', e);
      }
    }
  }

  if (dropped) {
    // Return current state unchanged; action was dropped by a payload interceptor.
    invalidatePlayerEntityCaches();
    return state !== undefined ? state : reducer(undefined, { type: '@@INIT' });
  }

  const effectiveAction =
    currentPayload !== action.payload ? { ...action, payload: currentPayload } : action;

  const stateBefore = state;
  let stateAfter = reducer(state, effectiveAction);
  const reduxActionHooks = modHooksRegistry.getHooks().onReduxAction;
  if (reduxActionHooks.length > 0) {
    for (const hook of reduxActionHooks) {
      try {
        const result = hook(
          action.type,
          stateBefore ?? stateAfter,
          stateAfter,
          currentPayload as Readonly<unknown>,
        );
        if (result !== null && result !== undefined && typeof result === 'object') {
          stateAfter = result;
        }
      } catch (e) {
        console.error('[Mod] onReduxAction hook error:', e);
      }
    }
  }
  // These hooks may also edit the mod's data catalogs without replacing slices.
  if (payloadHooks.length || reduxActionHooks.length) invalidatePlayerEntityCaches();
  return stateAfter;
};

initializeBatchReducer(enhancedReducer);

export const useSaveReducer = (saveName: string | undefined): SaveStore => {
  const actionLogContext = useContext(ReduxActionLogContext);
  const saveErrorContext = useContext(SaveErrorContext);
  const saveManagerRef = useRef<DebouncedSaveManager | null>(null);
  const loadedRef = useRef<string | undefined>(undefined);
  const [loaded, setLoaded] = useState<string | undefined>(undefined);
  const [loadFailed, setLoadFailed] = useState<boolean>(false);
  const [loadError, setLoadError] = useState<SaveLoadErrorDetails | undefined>(undefined);
  const [_isInitializing, setIsInitializing] = useState<boolean>(false);

  const { store, saveManager } = useMemo(() => {
    const actionLogger =
      (_store: { getState: () => RootState }) =>
      (next: (action: Action) => unknown) =>
      (action: unknown) => {
        if (isAction(action)) recordGameAction(action, _store.getState(), saveName);
        if (isAction(action) && !action.type.includes('Viewport')) {
          // Keep crash-report context without retaining old fights and save states.
          actionLogContext.logRef.current.push(diagnosticParameters(action));
          while (actionLogContext.logRef.current.length > 100) {
            actionLogContext.logRef.current.shift();
          }
        }

        let result: unknown;
        try {
          result = next(isAction(action) ? action : { type: String(action) });
        } catch (error) {
          console.error(
            '[Redux dispatch failed]',
            isAction(action) ? action.type : 'Invalid action',
            error instanceof Error ? (error.stack ?? error.message) : error,
          );
          throw error;
        }

        // Save manager now gets state directly from store on each interval
        // No need to update it on every action - this simplifies the logic
        // and matches the backup system's proven reliability

        return result;
      };

    // Create store
    const store = configureStore({
      reducer: enhancedReducer,
      middleware: (getDefaultMiddleware) => {
        const middleware = getDefaultMiddleware({
          serializableCheck: {
            ignoredActionPaths: COMBAT_CACHE_FIELDS,
            ignoredPaths: COMBAT_CACHE_FIELDS,
          },
          immutableCheck: { ignoredPaths: COMBAT_CACHE_FIELDS },
        });
        return middleware.concat(actionLogger, formationPuzzleHandoff, activityMetricsMiddleware);
      },
    });

    let saveManager: DebouncedSaveManager;

    if (saveManagerRef.current) {
      saveManagerRef.current.forceSave('Save switching');
    }

    if (saveName) {
      // Mark that we're initializing a save
      setIsInitializing(true);
      setLoadFailed(false);
      setLoadError(undefined);

      // Create save manager for this save
      saveManager = new DebouncedSaveManager({
        saveName,
        saveInterval: 10000, // 10 seconds
        store,
        onSaveSuccess: () => {
          console.log(`Save "${saveName}" written successfully`);
          saveErrorContext.clearSaveError();
        },
        onSaveError: (error) => {
          console.error(`Failed to save "${saveName}":`, error);
          saveErrorContext.reportSaveError(error);
        },
        onLoadSuccess: (loadedState) => {
          console.log(`Save "${saveName}" loaded successfully`);
          // Restore state to store
          if (loadedState) {
            try {
              store.dispatch({ type: 'RESTORE_STATE', payload: loadedState, saveName });
              if (!loadedState.sect?.disciples) {
                store.dispatch(initializeSectState());
              }
            } catch (error) {
              const reason = error instanceof Error ? error.message : String(error);
              throw new Error(`Failed while restoring the loaded save: ${reason}`, {
                cause: error,
              });
            }
          }
        },
        onInitialized: (loadedState) => {
          try {
            if (!loadedState) {
              store.dispatch(initializeSectState());
            }
          } catch (error) {
            const reason = error instanceof Error ? error.message : String(error);
            throw new Error(`Failed while initializing the save state: ${reason}`, {
              cause: error,
            });
          }
          setLoaded(saveName);
          loadedRef.current = saveName;
          setIsInitializing(false);
          setLoadFailed(false);
          setLoadError(undefined);
          console.log(`Save "${saveName}" initialized successfully`);
        },
        onLoadError: (details) => {
          console.error(`Failed to load save "${saveName}":`, details.error);
          setLoaded(undefined);
          loadedRef.current = undefined;
          setIsInitializing(false);
          setLoadFailed(true);
          setLoadError(details);
        },
      });

      // Initialize save manager (this loads the save)
      saveManager.initialize();
    } else {
      // No save name - create a dummy save manager that doesn't persist
      saveManager = new DebouncedSaveManager({
        saveName: 'temp',
        saveInterval: Number.MAX_SAFE_INTEGER, // Never save
        store,
      });
      setLoaded(undefined);
      loadedRef.current = undefined;
      setIsInitializing(false);
      setLoadFailed(false);
      setLoadError(undefined);
    }

    saveManagerRef.current = saveManager;

    return { store, saveManager };
  }, [saveName]);

  return { store, saveManager, loadedSave: loaded, loadFailed, loadError };
};

// Export store for use in non-React contexts (e.g., mod hooks)
export const store: typeof _exampleStore = _exampleStore;
