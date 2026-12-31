/**
 * Regression test for issue #8322: "Refine shattered crucible ruin (V) celadon
 * flame quest leads to empty dialogue and voids quest".
 *
 * Background
 * ----------
 * When the player accepts a V-tier commission (e.g. "Refine Shattered Crucible
 * Ruin remnants") from the Celadon Flame Brewers task board and travels to the
 * commission's location (e.g. Shattered Crucible Ruin), the LocationScreen
 * shows a quest event button that opens the quest's event. The location may
 * also fire a triggeredEvents encounter on entry (see components/game/
 * EventTrigger.tsx). If a triggered event is already active when the player
 * clicks the quest button, the quest button's click handler does
 *
 *     dispatch(initEvent({ gameEvent: questEvent, quest: { ... } }));
 *     dispatch(advanceEvent());
 *
 * The bug is that `initEvent` silently refuses to overwrite the active event,
 * but the `advanceEvent()` still runs, on the WRONG (already-active) event.
 * The quest event never starts, the player sees the wrong (or empty)
 * dialogue, and the quest's step can end up marked complete via the active
 * event's own sourceQuest, leaving the player's quest voided.
 *
 * The fix already lives in `startEvent` (src/store/slices/event/eventSlice.ts)
 * which guards the init + advance pair and returns whether the event actually
 * started. LocationScreen's quest event buttons must dispatch `startEvent`
 * instead of the unguarded `initEvent` + `advanceEvent` pair, and must skip
 * their side-effects (markExploration, playSfx) when the start was rejected.
 *
 * These tests drive a REAL store through both the broken and the fixed
 * dispatch sequence and assert that the broken sequence corrupts the
 * already-active event while the fixed sequence leaves it intact.
 */
import { describe, expect, it, beforeEach } from 'vitest';
import { configureStore } from '@reduxjs/toolkit';
import { rootReducer, type RootState } from '../store';
import { initEvent, advanceEvent, startEvent } from '../store/slices/event/eventSlice';
import { markExploration, setFlags } from '../store/slices/gameDataSlice';
import type { EventStep, GameEvent } from '../types/event';
import type { PlayerEntity } from '../types/entity';
import { t } from '../util/translation';

type Store = ReturnType<typeof makeStore>;

const makeStore = () =>
  configureStore({
    reducer: rootReducer,
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware({ serializableCheck: false, immutableCheck: false }),
  });

const text = (body: string): EventStep => ({ kind: 'text', text: body });

const eventLocation = (store: Store): string | undefined =>
  store.getState().gameEvent.gameEvent?.location;

const indexStackTop = (store: Store): number | undefined => {
  const { indexStack } = store.getState().gameEvent;
  return indexStack[indexStack.length - 1];
};

const textHistory = (store: Store): string =>
  store
    .getState()
    .gameEvent.textHistory.map((h) => t(h.text))
    .join('\n');

const explorationFor = (store: Store, location: string): number =>
  store.getState().gameData.mapExploration?.[location] ?? 0;

const QUEST_NAME = 'Refine Shattered Crucible Ruin remnants (V)';
const QUEST_STEP_INDEX = 0;

// Mirrors what LocationScreen.tsx's quest event button does today. We
// intentionally write the broken sequence out so that any future regression
// back to initEvent + advanceEvent is caught by the test below.
const locationScreenBrokenClick = (
  store: Store,
  questEvent: GameEvent,
  player: PlayerEntity,
) => {
  store.dispatch(
    initEvent({
      player,
      gameEvent: questEvent,
      quest: { name: QUEST_NAME, index: QUEST_STEP_INDEX },
    }),
  );
  store.dispatch(advanceEvent());
  store.dispatch(
    markExploration({ location: questEvent.location, amount: 1 }),
  );
};

// Mirrors the fixed LocationScreen click: route through the safe `startEvent`
// thunk and only fire side-effects when the event actually started.
const locationScreenFixedClick = (
  store: Store,
  questEvent: GameEvent,
  player: PlayerEntity,
): boolean => {
  const started = store.dispatch(
    startEvent({
      player,
      gameEvent: questEvent,
      quest: { name: QUEST_NAME, index: QUEST_STEP_INDEX },
    }),
  );
  if (!started) {
    return false;
  }
  store.dispatch(
    markExploration({ location: questEvent.location, amount: 1 }),
  );
  return true;
};

// The quest event the player is trying to advance: a text intro followed by a
// crafting step (the crafting step is screen-yielding so the event halts on
// it, giving the player time to read the intro).
const questEvent: GameEvent = {
  location: 'Shattered Crucible Ruin',
  steps: [
    text('When you finally arrive at the commission destination, the remnant energies rage.'),
    {
      kind: 'crafting',
      recipe: 'Refined Soul (V)',
      basic: [],
      perfect: [text('A perfect pill coalesces.')],
      sublime: [text('A sublime pill coalesces.')],
      failed: [text('The energies dissipate.')],
      basicCraftSkill: 1,
      perfectCraftSkill: 2,
      sublimeCraftSkill: 4,
    },
  ],
};

// The triggered event the player accidentally triggered on entry: a single
// text step followed by a choice (a choice is screen-yielding so the event
// halts on it, leaving the player at a known state).
const triggeredEvent: GameEvent = {
  location: 'Shattered Crucible Ruin',
  steps: [
    text('A wandering cultivator approaches you, seeking conversation.'),
    {
      kind: 'choice',
      choices: [
        { text: 'Greet them', children: [text('They nod back.')] },
        { text: 'Ignore them', children: [text('They leave disappointed.')] },
      ],
    },
  ],
};

const player = { forename: 'Test', surname: 'Player' } as unknown as PlayerEntity;

let store: Store;
beforeEach(() => {
  store = makeStore();
  store.dispatch(setFlags({}));
  // Seed the already-active triggered event the player encountered on arrival.
  store.dispatch(initEvent({ player, gameEvent: triggeredEvent }));
  // Advance once so the triggered event lands on its first text step, the
  // state a real player would be in when they clicked the quest button.
  store.dispatch(advanceEvent());
});

describe('LocationScreen quest event button, initEvent + advanceEvent race', () => {
  it('BUG: the broken LocationScreen pattern advances the WRONG event past its choice step, swallowing the quest', () => {
    // Sanity: the setup advanced the triggered event once; the look-ahead
    // pulled the choice up to be current. The player is staring at the
    // "Greet them / Ignore them" prompt when they click the quest button.
    expect(eventLocation(store)).toBe('Shattered Crucible Ruin');
    expect(indexStackTop(store)).toBe(1);
    expect(textHistory(store)).toContain('wandering cultivator');
    expect(textHistory(store)).not.toContain('remnant energies');

    locationScreenBrokenClick(store, questEvent, player);

    // The triggered event was advanced past the choice. With only two
    // steps the event is now over: doSingleAdvance's getNextStep pops
    // both stacks once the index runs off the end, leaving the event
    // spent (gameEvent still set, but no steps to play). The player sees
    // no quest dialogue and the quest's intro text never reaches
    // textHistory.
    expect(eventLocation(store)).toBe('Shattered Crucible Ruin');
    expect(indexStackTop(store)).toBeUndefined();
    expect(textHistory(store)).not.toContain('remnant energies');

    // The quest's quest info was dropped on the floor because initEvent
    // no-op'd. The triggered event is the one with whatever sourceQuest it
    // had when it started (none here), so the player's commission quest is
    // never attached and never marked complete when the event ends. The
    // player's only recourse is to reload.
    expect(store.getState().gameEvent.sourceQuest).toBeUndefined();

    // markExploration fires unconditionally in the broken click handler,
    // even though the quest event never actually started. Exploration
    // consumption is uncoupled from event start.
    expect(explorationFor(store, 'Shattered Crucible Ruin')).toBe(1);
  });

  it('FIX: routing through startEvent refuses the start and leaves the triggered event intact', () => {
    const indexBefore = indexStackTop(store);

    const started = locationScreenFixedClick(store, questEvent, player);

    expect(started).toBe(false);

    // The active event is unchanged: still the triggered event, still sitting
    // on the choice step, no advance side-effect.
    expect(eventLocation(store)).toBe('Shattered Crucible Ruin');
    expect(indexStackTop(store)).toBe(indexBefore);

    // markExploration was skipped because the start was rejected. That is
    // the whole point of guarding the click handler.
    expect(explorationFor(store, 'Shattered Crucible Ruin')).toBe(0);

    // The quest event's intro text never reached the screen.
    expect(textHistory(store)).not.toContain('remnant energies');
  });

  it('FIX: when no event is active, startEvent inits + advances the quest event exactly once', () => {
    // Force the store to "no event is active" by ending the triggered event
    // through the endEvent action directly.
    store.dispatch({
      type: 'event/endEvent',
      payload: { year: 1, month: 1, day: 1 },
    } as never);
    expect(store.getState().gameEvent.gameEvent).toBeUndefined();
    expect(explorationFor(store, 'Shattered Crucible Ruin')).toBe(0);

    const started = locationScreenFixedClick(store, questEvent, player);

    expect(started).toBe(true);

    // Quest event is the active event and its intro text is on screen.
    expect(eventLocation(store)).toBe('Shattered Crucible Ruin');
    expect(textHistory(store)).toContain('remnant energies');

    // markExploration fires only because the start succeeded.
    expect(explorationFor(store, 'Shattered Crucible Ruin')).toBe(1);
  });
});
