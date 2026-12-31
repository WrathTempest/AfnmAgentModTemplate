import React, {
  PropsWithChildren,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { Provider } from 'react-redux';
import { MainMenuScreen } from '../../../screens/mainMenu/MainMenuScreen';
import { useSaveReducer } from '../../../store';
import type { RootState } from '../../../store';
import { ClearSaveContext, ClearSaveContextProps } from './SaveRouterData';
import { Box, CircularProgress } from '@mui/material';
import { BackgroundContext } from '../../mui/BackgroundContextProps';
import MemoBackgroundImage from '../../mui/BackgroundImage';
import background from '../../../assets/locations/bg/sect.png';
import { useLiveAnalytics } from '../../hooks/analytics/useLiveAnalytics';
import { getAnalyticsService } from '../../hooks/analytics/AnalyticsService';
import { DebouncedSaveManager } from '../../../util/debouncedSaveManager';
import { setActiveStore } from '../../../mod/modStoreRegistry';
import { getBackupFolderName } from './getBackupFolderName';
import { BugReportContext } from '../bugReport/BugReportContext';
import { GameMcpBridge } from '../../../mcp/GameMcpBridge';

export const SaveRouter: React.FC<PropsWithChildren> = (props) => {
  const [saveName, setSaveName] = useState<string | undefined>(undefined);
  const reduxState = useSaveReducer(saveName);
  useLiveAnalytics(saveName && reduxState.loadedSave === saveName ? reduxState.store : undefined);
  const { reportSaveLoadFailure } = useContext(BugReportContext);
  const saveManagerRef = useRef<DebouncedSaveManager | null>(null);

  useEffect(() => {
    console.info('[GameLifecycle] SaveRouter mounted');
    return () => console.info('[GameLifecycle] SaveRouter unmounted');
  }, []);

  useEffect(() => {
    console.info(
      `[GameLifecycle] Save route ${JSON.stringify({
        saveName: saveName ?? null,
        loadedSave: reduxState.loadedSave ?? null,
        loadFailed: reduxState.loadFailed,
      })}`,
    );
  }, [saveName, reduxState.loadedSave, reduxState.loadFailed]);

  // Keep ref updated with current save manager
  useEffect(() => {
    saveManagerRef.current = reduxState.saveManager;
  }, [reduxState.saveManager]);

  // Fall back to the main menu when a save load fails so the player is not
  // trapped on the loading screen.
  useEffect(() => {
    if (reduxState.loadFailed && saveName !== undefined) {
      console.info('[GameLifecycle] Returning to menu after save load failure');
      console.error(`Save "${saveName}" failed to load, returning to main menu`);
      reportSaveLoadFailure({
        saveName,
        error:
          reduxState.loadError?.error ??
          new Error('The save could not be loaded for an unknown reason'),
        saveData: reduxState.loadError?.saveData,
      });
      setSaveName(undefined);
    }
  }, [reduxState.loadError, reduxState.loadFailed, reportSaveLoadFailure, saveName]);

  const clearSave = useCallback(async () => {
    console.info('[GameLifecycle] Return to menu requested through clearSave');
    // Force save before clearing to ensure all changes are persisted
    if (saveManagerRef.current) {
      try {
        await saveManagerRef.current.forceSave('Exiting to main menu');
      } catch (error) {
        console.error('Failed to save before exiting:', error);
      }
    }
    setSaveName(undefined);
  }, []);

  const contextVal: ClearSaveContextProps = useMemo(
    () => ({
      saveName,
      clearSave,
    }),
    [clearSave, saveName],
  );

  // Set character ID for analytics when save is loaded
  useEffect(() => {
    const service = getAnalyticsService();
    if (service && saveName && reduxState.loadedSave === saveName) {
      service.setCharacter(saveName);
      console.log('Analytics: Character set to', saveName);
    }
  }, [saveName, reduxState.loadedSave]);

  // Register save API on window when a save is active, clear it when not.
  useEffect(() => {
    if (!reduxState.loadedSave) return;

    window.__modSaveAPI = {
      makeSave: async (filename: string) => {
        const state = window.gameStore?.getState() as RootState | undefined;
        if (!state) throw new Error('[Mod API] makeSave: no game state available');
        // Update lastPlayed so the mod save appears as most recent
        const stateCopy = { ...state, newGame: { ...state.newGame, lastPlayed: Date.now() } };
        const saveData = JSON.stringify(stateCopy);
        JSON.parse(saveData);
        const folder = getBackupFolderName(stateCopy);
        const success = await window.myFS?.writeSaveBackup(folder, filename, saveData);
        if (!success) throw new Error(`[Mod API] makeSave: failed to write ${filename}`);
      },
      loadSave: async (filename: string) => {
        const state = window.gameStore?.getState() as RootState | undefined;
        if (!state) throw new Error('[Mod API] loadSave: no game state available');
        const folder = getBackupFolderName(state);
        const saveData = await window.myFS?.readSaveBackup(folder, filename);
        if (!saveData) throw new Error(`[Mod API] loadSave: could not read ${filename}`);
        const parsedState = JSON.parse(saveData) as RootState;
        window.gameStore?.dispatch({
          type: 'RESTORE_STATE',
          payload: parsedState,
          saveName: reduxState.loadedSave,
        });
      },
      listSaves: async () => {
        const state = window.gameStore?.getState() as RootState | undefined;
        if (!state) throw new Error('[Mod API] listSaves: no game state available');
        const folder = getBackupFolderName(state);
        const saves = await window.myFS?.discoverSaveBackups(folder);
        if (!saves) throw new Error('[Mod API] listSaves: could not list saves');
        return saves;
      },
    };

    return () => {
      window.__modSaveAPI = undefined;
      window.hasRedux = false;
    };
  }, [reduxState.loadedSave]);

  // Expose the Redux store via window.gameStore for debugging and cheat scripts.
  // We maintain a single stable object so that external scripts wrapping dispatch
  // (e.g. setting window.gameStore.originalDispatch) don't lose their patches when
  // the store is recreated on save load. originalDispatch is always updated to the
  // current store's raw dispatch so cheat wrappers can safely fall through to it.
  useEffect(() => {
    const store = reduxState.store;
    type StoreAction = Parameters<typeof store.dispatch>[0];
    const rawDispatch = (action: unknown) => store.dispatch(action as StoreAction);
    const rawGetState = () => store.getState();
    const rawSubscribe = (listener: () => void) => store.subscribe(listener);

    // Register the store directly with the mod API registry so that
    // modAPI.subscribe listeners talk to the real Redux store without any
    // intermediate proxy or property-setter indirection.
    setActiveStore(rawSubscribe, rawGetState);

    if (!window.gameStore) {
      window.gameStore = {
        dispatch: rawDispatch,
        getState: rawGetState,
        originalDispatch: rawDispatch,
        subscribe: rawSubscribe,
      };
    } else {
      window.gameStore.originalDispatch = rawDispatch;
      window.gameStore.dispatch = rawDispatch;
      window.gameStore.getState = rawGetState;
      window.gameStore.subscribe = rawSubscribe;
    }

    window.hasRedux = !!reduxState.loadedSave;
  }, [reduxState.store, reduxState.loadedSave]);

  if (saveName) {
    // Show loading screen if save hasn't finished loading yet
    // OR if the loadedSave doesn't match (shouldn't happen but safety check)
    if (!reduxState.loadedSave || reduxState.loadedSave !== saveName) {
      return (
        <Box
          sx={{
            width: '100vw',
            height: '100vh',
            position: 'relative',
          }}
        >
          <BackgroundContext.Provider value={{ currentBackground: { current: background } }}>
            <MemoBackgroundImage image={background} screenEffect="driftingLeaves" />
          </BackgroundContext.Provider>
          <Box
            sx={{
              position: 'absolute',
              width: '100%',
              height: '100%',
              background: 'rgba(0,0,0,0.8)',
            }}
          />
          <CircularProgress
            size="100px"
            disableShrink
            sx={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
            }}
          />
        </Box>
      );
    }

    return (
      <Provider store={reduxState.store}>
        <GameMcpBridge />
        <ClearSaveContext.Provider value={contextVal}>{props.children}</ClearSaveContext.Provider>
      </Provider>
    );
  }

  return <MainMenuScreen setSave={setSaveName} />;
};
