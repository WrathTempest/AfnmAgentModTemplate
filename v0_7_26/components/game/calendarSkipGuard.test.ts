import { configureStore } from '@reduxjs/toolkit';
import { describe, expect, it } from 'vitest';
import { rootReducer } from '../../store';
import { festivalLocationId, festivalNightLocationId } from '../../data/locations/locationNames';
import {
  festivalActive,
} from '../../data/tutorial/festivalFlags';
import { setFlag } from '../../store/slices/gameDataSlice';
import { shouldBlockCalendarAccess, shouldBlockCalendarSkip } from './calendarSkipGuard';
import type { GameEvent } from '../../types/event';

/**
 * Regression test for issue #8122:
 * "Using calendar to skip months while inside the festival menu allows you to
 * stay in the festival".
 *
 * The player UI inside an event (e.g. the blossom festival menu) renders a
 * calendar dialog with a "skip-to-next-month" button. That button dispatches
 * `advanceDays`, which advances the in-game clock regardless of whether an
 * event is currently active. Because the festival's event definition is
 * marked `reentrant: true`, advancing the clock while still inside the
 * festival's event lets the player chain through the festival options
 * indefinitely.
 *
 * The fix is to gate the calendar skip on `shouldBlockCalendarSkip`, which
 * returns true whenever any event is currently on the stack. The tests below
 * verify that the predicate returns true exactly when `state.gameEvent.gameEvent`
 * is defined.
 */

const buildStore = () => configureStore({ reducer: rootReducer });

const minimalGameEvent: GameEvent = {
  location: 'test-location',
  steps: [
    {
      kind: 'text',
      text: 'Test festival placeholder.',
    },
    {
      kind: 'exit',
    },
  ],
};

describe('calendarSkipGuard (issue #8122)', () => {
  it('does not block the calendar skip when no event is active', () => {
    const store = buildStore();
    expect(store.getState().gameEvent.gameEvent).toBeUndefined();
    expect(shouldBlockCalendarSkip(store.getState())).toBe(false);
  });

  it('blocks the calendar skip while an event (festival) is active', () => {
    const store = buildStore();
    // Simulate the player being inside the festival menu by setting the
    // active `gameEvent` on the event slice (this is what `initEvent` does
    // when a calendar event like the blossom festival triggers).
    store.dispatch({
      type: 'event/initEvent',
      payload: {
        player: store.getState().player.player,
        gameEvent: minimalGameEvent,
      },
    });

    expect(store.getState().gameEvent.gameEvent).toBeDefined();
    expect(shouldBlockCalendarSkip(store.getState())).toBe(true);
  });
});
describe('opening calendar access', () => {
  it('blocks access and skipping between festival events', () => {
    const store = buildStore();
    store.dispatch(setFlag({ flag: festivalActive, value: 1 }));
    expect(shouldBlockCalendarAccess(store.getState())).toBe(true);
    expect(shouldBlockCalendarSkip(store.getState())).toBe(true);
    store.dispatch(setFlag({ flag: festivalActive, value: 0 }));
    expect(shouldBlockCalendarAccess(store.getState())).toBe(false);
  });
  it.each([festivalLocationId, festivalNightLocationId])(
    'blocks the opening location %s',
    (location) => {
      const state = buildStore().getState();
      expect(
        shouldBlockCalendarAccess({ ...state, location: { ...state.location, current: location } }),
      ).toBe(true);
    },
  );
  it('blocks calendar access and skipping during a tutorial', () => {
    const state = buildStore().getState();
    const tutorialState = {
      ...state,
      tutorial: { ...state.tutorial, currentTutorial: { name: 'test', steps: [] } },
    };
    expect(shouldBlockCalendarAccess(tutorialState)).toBe(true);
    expect(shouldBlockCalendarSkip(tutorialState)).toBe(true);
  });
});
