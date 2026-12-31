import { describe, expect, it, beforeEach } from 'vitest';
import { configureStore } from '@reduxjs/toolkit';
import { rootReducer } from '../../../store';
import { initEvent, advanceEvent, pickChoice } from '../../../store/slices/event/eventSlice';
import { setFlags } from '../../../store/slices/gameDataSlice';
import { isEventAtEnd } from '../../../screens/event/isEventAtEnd';
import type { EventStep } from '../../../types/event';
import type { PlayerEntity } from '../../../types/entity';
import { realms } from '../../../types/realm';
import { t } from '../../../util/translation';
import { shadowCloakCultivationAccidentEventTrigger } from './shadowCloakCultivationAccident';

/**
 * Issue #8677: in the Shen Henda cultivation accident event the guard captain
 * sizes the player up and waves them in ("if you have the skill to handle an
 * unstable core, get in there"), and then, when the player takes the
 * "Attempt to stabilize him" choice he was just given, shouts "Hey, back off!"
 * and reconsiders a second time.
 *
 * The two lines lived on different steps: the invitation is inside a
 * `realm >= qiCondensation` conditional, the "back off" reaction was
 * unconditional, so a qi condensation player got both.
 *
 * These tests drive the REAL event through the REAL store with the same thunks
 * the event UI dispatches, so the conditionals are resolved by the live flag
 * scope rather than re-derived here.
 */

type Store = ReturnType<typeof makeStore>;

const makeStore = () =>
  configureStore({
    reducer: rootReducer,
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware({ serializableCheck: false, immutableCheck: false }),
  });

const currentStep = (store: Store): EventStep | undefined => {
  const { eventStepStack, indexStack } = store.getState().gameEvent;
  if (!eventStepStack.length || !indexStack.length) return undefined;
  return eventStepStack[eventStepStack.length - 1][indexStack[indexStack.length - 1]];
};

const atEnd = (store: Store): boolean => {
  const { eventStepStack, indexStack } = store.getState().gameEvent;
  return isEventAtEnd(eventStepStack, indexStack);
};

const historyText = (store: Store): string =>
  store
    .getState()
    .gameEvent.textHistory.map((h) => t(h.text))
    .join('\n');

/** Advance the way a player clicking Continue would, stopping on a choice. */
const drainToChoice = (store: Store, max = 100) => {
  for (let i = 0; i < max; i++) {
    if (atEnd(store) || currentStep(store)?.kind === 'choice') return;
    store.dispatch(advanceEvent());
  }
  throw new Error('drainToChoice: event never reached a choice or the end');
};

/** Start the accident event with the player's realm forced to `realm`. */
const startAccidentEvent = (store: Store, realm: (typeof realms)[number]) => {
  store.dispatch(setFlags({ realm: realms.indexOf(realm) }));
  store.dispatch(
    initEvent({
      player: store.getState().player.player as PlayerEntity,
      gameEvent: shadowCloakCultivationAccidentEventTrigger.event,
    }),
  );
};

// The index of "Attempt to stabilize him" in the crisis choice. Resolved from
// the event data so the test does not silently drift if the order changes.
const stabilizeChoiceIndex = (store: Store): number => {
  const step = currentStep(store);
  if (step?.kind !== 'choice') throw new Error(`expected a choice, got ${step?.kind}`);
  const index = step.choices.findIndex((c) => c.text === 'Attempt to stabilize him');
  if (index < 0) throw new Error('"Attempt to stabilize him" choice not found');
  return index;
};

let store: Store;
beforeEach(() => {
  store = makeStore();
});

describe('Shen Henda cultivation accident - guard reaction to stabilizing (issue #8677)', () => {
  it('does not tell a qi condensation player to back off after inviting them in', () => {
    startAccidentEvent(store, 'qiCondensation');
    drainToChoice(store);

    // The captain has just waved the player in.
    expect(historyText(store)).toContain('get in there');

    store.dispatch(pickChoice(stabilizeChoiceIndex(store)));
    drainToChoice(store);

    // ...so he must not turn around and order them away from the boy.
    expect(historyText(store)).not.toContain('back off');
    // The stabilize attempt itself must still play out.
    expect(historyText(store)).toContain('the body is just another form of cauldron');
  });

  it('keeps the "back off" reaction for a player the captain never invited in', () => {
    startAccidentEvent(store, 'mundane');
    drainToChoice(store);

    // A mundane player was ordered to stand clear, never waved in.
    expect(historyText(store)).toContain('Stand back');
    expect(historyText(store)).not.toContain('get in there');

    store.dispatch(pickChoice(stabilizeChoiceIndex(store)));
    drainToChoice(store);

    // Rushing in unbidden still earns the shout and the second look.
    expect(historyText(store)).toContain('back off');
  });
});
