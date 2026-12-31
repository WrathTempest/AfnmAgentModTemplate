import { describe, expect, it } from 'vitest';
import type { ThunkDispatch, Action } from '@reduxjs/toolkit';
import { initEvent, triggerMapEvent } from './eventSlice';
import { completeMapEvent } from '../locationSlice';
import { markExploration } from '../gameDataSlice';
import { recordCompleteEvent } from '../monthSlice';
import { rootReducer, type RootState } from '../..';
import { starDrapedPeak } from '../../../data/locations/meridianOpening/starDrapedPeak';


/**
 * Regression tests for issue #6587: a lifeform/manifestation "gift" event can
 * interject during travel (via `changeCurrentLocation` -> `tryTriggerCreativityGift`)
 * before a map event runs. Because `initEvent` refuses to overwrite an active
 * event, firing the map event unconditionally would silently drop it while still
 * consuming its marker. `triggerMapEvent` must leave the marker untouched when an
 * event is already active.
 */

const location = starDrapedPeak.name;
const mapEvent = starDrapedPeak.mapEvents?.find((event) => event.name === 'Xing Kuilei');
if (!mapEvent) throw new Error('Missing Star Draped Peak map event');

const makeHarness = (activeEvent: boolean) => {
  const dispatched: Action[] = [];
  const dispatch = ((action: Action) => {
    dispatched.push(action);
    return action;
  }) as unknown as ThunkDispatch<RootState, unknown, Action>;

  const initial = rootReducer(undefined, { type: '@@INIT' });
  const state: RootState = {
    ...initial,
    gameEvent: {
      ...initial.gameEvent,
      gameEvent: activeEvent ? { location, steps: [] } : undefined,
    },
    location: {
      ...initial.location,
      locations: {
        ...initial.location.locations,
        [location]: {
          buildingState: {},
          currentMapEventName: undefined,
          currentMapEventDuration: 0,
          mapEventCooldown: {},
          activeMapEvents: [{ name: mapEvent.name, duration: 0 }],
        },
      },
    },
  };

  const getState = () => state;

  return { dispatch, getState, dispatched };
};

describe('triggerMapEvent', () => {
  it('does not start or consume the map event when another event is already active', () => {
    const { dispatch, getState, dispatched } = makeHarness(true);

    const started = triggerMapEvent(location, mapEvent)(dispatch, getState, undefined);

    expect(started).toBe(false);
    // No marker consumption, no event init, nothing dispatched at all.
    expect(dispatched).toHaveLength(0);
  });

  it('starts the map event and consumes its marker when no event is active', () => {
    const { dispatch, getState, dispatched } = makeHarness(false);

    const started = triggerMapEvent(location, mapEvent)(dispatch, getState, undefined);

    expect(started).toBe(true);

    const init = dispatched.find(initEvent.match);
    expect(init).toBeDefined();
    expect(init!.payload.gameEvent.location).toBe(location);
    expect(init!.payload.gameEvent.steps).toEqual(mapEvent.event);

    const complete = dispatched.find(completeMapEvent.match);
    expect(complete).toBeDefined();
    expect(complete!.payload).toEqual({ locationName: location, eventName: mapEvent.name });

    const explore = dispatched.find(markExploration.match);
    expect(explore).toBeDefined();
    expect(explore!.payload).toEqual({ location, amount: 1 });

    const record = dispatched.find(recordCompleteEvent.match);
    expect(record).toBeDefined();
    expect(record!.payload).toBe(mapEvent.name);
  });
});
