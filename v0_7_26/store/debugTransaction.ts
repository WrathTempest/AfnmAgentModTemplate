import { configureStore } from '@reduxjs/toolkit';
import { enhancedReducer } from './index';
import type { AppThunk } from './index';
import { commitDebugState } from './debugState';

// Run synchronous debug presets with real thunks and mod hooks, but without
// notifying the UI or scanning the entire state after every intermediate action.
export const runDebugTransaction =
  (operation: AppThunk): AppThunk =>
  (dispatch, getState) => {
    const localStore = configureStore({
      reducer: enhancedReducer,
      preloadedState: getState(),
      middleware: (getDefaultMiddleware) =>
        getDefaultMiddleware({
          serializableCheck: false,
          immutableCheck: false,
        }),
      devTools: false,
    });
    localStore.dispatch(operation);
    dispatch(commitDebugState(localStore.getState()));
  };
