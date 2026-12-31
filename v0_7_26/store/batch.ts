import { configureStore } from '@reduxjs/toolkit';
import type { AppThunk, enhancedReducer } from './index';
import { commitBatchState, getHerbsGrown, getSpiritStonesEarned } from './batchState';
import { recordGameAction } from '../util/gameActionDiagnostics';

let batchReducer: typeof enhancedReducer | undefined;

// The store supplies its reducer after initialization. Importing it here at
// runtime would create calendarSlice -> batch -> store -> calendarSlice.
export const initializeBatchReducer = (reducer: typeof enhancedReducer): void => {
  batchReducer = reducer;
};

// Execute synchronous actions and thunks against private state. Each action sees
// the preceding changes and runs mod hooks, but only the final commit reaches
// the live store's middleware, subscribers and DevTools. A thrown error leaves
// the live Redux state unchanged. External side effects are not rolled back.
export const batch =
  (operation: AppThunk): AppThunk =>
  (dispatch, getState) => {
    const reduce = batchReducer;
    if (!reduce) throw new Error('Redux batch reducer has not been initialized');
    const initialState = getState();
    let initialized = false;
    let spiritStonesEarned = 0;
    let herbsGrown: Map<string, number> | undefined;
    const localStore = configureStore({
      reducer: (state = initialState, action) => {
        // Bootstrapping the private store must not run an extra mod hook.
        if (!initialized) {
          initialized = true;
          return state;
        }
        recordGameAction(action, state, undefined, true);
        const nextState = reduce(state, action);
        if (nextState.inventory !== state.inventory || 'meta' in action) {
          spiritStonesEarned += getSpiritStonesEarned(
            action,
            nextState.inventory.money - state.inventory.money,
          );
        }
        if (nextState.herbField !== state.herbField) {
          const matured = getHerbsGrown(action);
          if (matured?.length) {
            const counts = (herbsGrown ??= new Map<string, number>());
            for (const [name, count] of matured) counts.set(name, (counts.get(name) ?? 0) + count);
          }
        }
        return nextState;
      },
      preloadedState: initialState,
      middleware: (getDefaultMiddleware) =>
        getDefaultMiddleware({
          serializableCheck: false,
          immutableCheck: false,
        }),
      devTools: false,
    });
    localStore.dispatch(operation);
    dispatch(
      commitBatchState(
        localStore.getState(),
        spiritStonesEarned,
        herbsGrown ? [...herbsGrown] : undefined,
      ),
    );
  };
