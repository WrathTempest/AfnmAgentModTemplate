/**
 * Regression test for issue #9125: the dialogue soft-locks after the senior
 * merchants speech in the progenitor echo realm qualification event for the
 * Pillar Creation tier. The CF-realm player can interact with the dialogue UI
 * (history, inventory, consumables) but clicking Continue does not progress,
 * and only a manual save/load clears the stall.
 *
 * Root cause: `forceRefreshAllBuildings` (called from
 * `handleSetContentRealmOverride` when the content-realm override rises) tries
 * to mutate `state.location.locations[...]` directly. When the calling event
 * handler runs inside `processAdvance`, the locations map is still the
 * frozen-by-Redux-Toolkit reference from the original state. cloneState only
 * shallow-copies the location slice, not the inner `locations` map. The
 * mutation throws "Cannot add property <location>, object is not extensible",
 * which propagates up through the `advanceEvent` thunk. The dispatches at
 * the end of processAdvance never run, so the index never advances past the
 * speech, and the dialogue appears stuck. A save/load cycle clears it
 * because it replaces the live store with a freshly-loaded tree.
 *
 * The fix replaces `state.location.locations` with a fresh, unfrozen map
 * before delegating to `doUpdateLocations`, mirroring the breakthrough path
 * (`forceUpdateBuildings`) which already creates a new `locations` object
 * before its in-place mutation.
 */
import { describe, expect, it, beforeEach } from 'vitest';
import { configureStore } from '@reduxjs/toolkit';
import { rootReducer, type RootState } from '../../../';
import { forceRefreshAllBuildings } from '../../locationSlice';
import type { SetContentRealmOverrideStep } from '../../../../types';

type Store = ReturnType<typeof makeStore>;

const makeStore = () =>
  configureStore({
    reducer: rootReducer,
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware({ serializableCheck: false, immutableCheck: false }),
  });

/**
 * Mirrors the shallow clone that processAdvance applies before handing the
 * state off to step handlers, including the special case for the location
 * slice (a new outer object whose inner `locations` map is still the frozen
 * original reference). This is the precise shape that triggered the softlock.
 */
const cloneLikeProcessAdvance = (state: RootState): RootState => {
  const fullState = { ...state };
  fullState.location = { ...fullState.location };
  return fullState;
};

describe('forceRefreshAllBuildings (issue #9125)', () => {
  let store: Store;

  beforeEach(() => {
    store = makeStore();
  });

  it('does not throw when called on a processAdvance-shaped clone', () => {
    const cloned = cloneLikeProcessAdvance(store.getState() as RootState);

    expect(() => {
      forceRefreshAllBuildings(cloned);
    }).not.toThrow();
  });

  it('does not throw when called with the exact step that grants PC shop access', () => {
    // Replicates the full call sequence in handleSetContentRealmOverride.
    const cloned = cloneLikeProcessAdvance(store.getState() as RootState);
    cloned.player = { ...cloned.player };
    const step: SetContentRealmOverrideStep = {
      kind: 'setContentRealmOverride',
      realm: 'pillarCreation',
    };

    expect(() => {
      // Inline the body of handleSetContentRealmOverride so we don't have to
      // import the production handler (which has its own prerequisites).
      cloned.player.player = { ...cloned.player.player };
      cloned.player.player.contentRealmOverride = step.realm;
      forceRefreshAllBuildings(cloned);
    }).not.toThrow();
  });
});
