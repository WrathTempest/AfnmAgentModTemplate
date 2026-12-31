import { describe, expect, it, beforeEach } from 'vitest';
import { configureStore } from '@reduxjs/toolkit';
import { rootReducer } from '../../store';
import { initEvent, advanceEvent } from '../../store/slices/event/eventSlice';
import { setFlags } from '../../store/slices/gameDataSlice';
import { isEventAtEnd } from '../../screens/event/isEventAtEnd';
import type { EventStep } from '../../types/event';
import type { PlayerEntity } from '../../types/entity';
import { ziLiangIntroComplete } from '../quests/questFlags';
import { beastWaveXidianOutpost } from './beastWaveXidianOutpost';

/**
 * Issue #8997: on the Xidian Outpost beast wave, Zi Liang speaks to the player
 * on the parapet and then the event jumps to a choice with three options:
 * crush the wave, fight the beasts, or tend to the injured. The choice screen
 * is supposed to show Zi Liang's portrait in the background while the player
 * decides, the same way the speech step shows it, but the portrait was wiped
 * before the choice rendered.
 *
 * The cause was a stray `clearCharacter` step sitting right after the speech
 * inside the `ziLiangIntroComplete == 1` conditional branch; that explicitly
 * cleared `state.gameEvent.character` so the next advance landed on the choice
 * with no character set.
 *
 * These tests drive the REAL event through the REAL store with the same
 * thunks the event UI dispatches, so the conditionals are resolved by the
 * live flag scope and the character is read straight off the state the
 * `EventCharacterComponent` renders from.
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

/** Advance the way a player clicking Continue would, stopping on a choice. */
const drainToChoice = (store: Store, max = 100) => {
  for (let i = 0; i < max; i++) {
    if (atEnd(store) || currentStep(store)?.kind === 'choice') return;
    store.dispatch(advanceEvent());
  }
  throw new Error('drainToChoice: event never reached a choice or the end');
};

const startWave = (store: Store, flags: Record<string, number>) => {
  store.dispatch(setFlags(flags));
  store.dispatch(
    initEvent({
      player: store.getState().player.player as PlayerEntity,
      gameEvent: beastWaveXidianOutpost.event!,
    }),
  );
};

let store: Store;
beforeEach(() => {
  store = makeStore();
});

describe('Xidian Outpost beast wave - Zi Liang portrait on the choice screen (issue #8997)', () => {
  it('keeps Zi Liang as the active character when the choice screen opens', () => {
    startWave(store, { [ziLiangIntroComplete]: 1 });

    drainToChoice(store);

    // The player is now staring at the choice buttons. The portrait rendered
    // behind them must still be Zi Liang, the same character who just spoke.
    expect(currentStep(store)?.kind).toBe('choice');
    expect(store.getState().gameEvent.character).toBe('Zi Liang');
  });

  it('records Zi Liang in the event history when the choice opens', () => {
    startWave(store, { [ziLiangIntroComplete]: 1 });

    drainToChoice(store);

    // The speech line is in the history because the player has just read it.
    const lastSpeech = [...store.getState().gameEvent.textHistory]
      .reverse()
      .find((h) => h.character !== undefined);
    expect(lastSpeech?.character).toBe('Zi Liang');
  });
});
