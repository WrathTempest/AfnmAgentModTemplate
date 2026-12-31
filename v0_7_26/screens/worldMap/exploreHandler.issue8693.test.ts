/**
 * Regression test for issue #8693: "Did I permanently miss out on this secret"
 *
 * The Sunken Hall (lifeFlourishing) is a single-event location: a single
 * LocationEvent with `condition: '1'` whose own steps are a `conditional`
 * block that rotates through three themed vignettes (chamber / entrance /
 * geometry) on 4-5 month cooldowns, then falls back to a stanza describing
 * an unchanged chamber.
 *
 * The exploreHandler picks random events on `Explore` by weighted ballot. The
 * same event's weight is reduced by the location-state's `currentLocationLastEventCount`
 * anti-repeat mechanism. With weight = 6 for a 'mundane' event, six explorations
 * in a row would push the weight to 0 and the events array would be empty.
 *
 * That is fine for a multi-event location. It is a bug for the Sunken Hall,
 * which has exactly ONE event. The same event fires every time, so the count
 * monotonically increments. After enough clicks the weight hits zero, the
 * events array is empty, and the player sees the explore-fallback "You
 * explore the area but find nothing of interest." even though the location
 * still has a perfectly valid event whose inner conditional still has
 * branches to play.
 *
 * The fix: when the location has only one eligible event, the anti-repeat
 * penalty must not silently drop it. The fallback text is also updated to
 * reference what the player is waiting for, per the developer's note.
 */
import { describe, expect, it, beforeEach } from 'vitest';
import { configureStore } from '@reduxjs/toolkit';

import { rootReducer } from '../../store';
import { createExploreHandler } from './exploreHandler';
import { sunkenHall } from '../../data/locations/lifeFlourishing/sunkenHall';
import type { PlayerEntity } from '../../types/entity';
import { setFlags } from '../../store/slices/gameDataSlice';
import {
  changeCurrentLocation,
  markCurrentLocationEvent,
} from '../../store/slices/locationSlice';

type Store = ReturnType<typeof makeStore>;

const makeStore = () =>
  configureStore({
    reducer: rootReducer,
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware({ serializableCheck: false, immutableCheck: false }),
  });

const player = { forename: 'Test', surname: 'Player' } as unknown as PlayerEntity;

const minimalOptions = (store: Store) => ({
  location: sunkenHall,
  player,
  gameData: store.getState().gameData,
  gameEvent: store.getState().gameEvent,
  flags: store.getState().gameData.flags,
  locationData: store.getState().location,
  unlockedLocations: new Set<string>([sunkenHall.name]),
  questsWithSteps: [],
  dispatch: store.dispatch,
  playSfx: () => {},
  fallenStar: store.getState().fallenStar,
  charactersData: store.getState().characters,
});

let store: Store;
beforeEach(() => {
  store = makeStore();
  store.dispatch(setFlags({}));
  // Pretend the player landed on the Sunken Hall.
  store.dispatch(changeCurrentLocation(sunkenHall.name));
});

describe('exploreHandler - Sunken Hall single-event location (issue #8693)', () => {
  it('still fires the location event when the same event has been seen six times in a row', () => {
    // Simulate the player having just resolved the Sunken Hall event on the
    // previous six clicks. With the anti-repeat penalty left unmitigated,
    // the event's weight is 0 and the explore-fallback fires instead.
    store.dispatch(markCurrentLocationEvent(0));
    store.dispatch(markCurrentLocationEvent(0));
    store.dispatch(markCurrentLocationEvent(0));
    store.dispatch(markCurrentLocationEvent(0));
    store.dispatch(markCurrentLocationEvent(0));
    store.dispatch(markCurrentLocationEvent(0));

    expect(store.getState().location.currentLocationLastEvent).toBe(0);
    expect(store.getState().location.currentLocationLastEventCount).toBe(6);

    const handler = createExploreHandler(minimalOptions(store));
    handler();

    const activeEvent = store.getState().gameEvent.gameEvent;
    expect(activeEvent).toBeDefined();
    // The fallback path produces a single text step whose body is the
    // generic "nothing of interest" line. The real event runs a
    // `conditional` step in its place, so that is the shape we expect.
    expect(activeEvent?.steps[0]?.kind).toBe('conditional');
  });
});
