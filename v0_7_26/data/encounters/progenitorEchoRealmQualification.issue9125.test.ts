/**
 * Regression test for issue #9125: the dialogue soft-locks after the senior
 * merchants speech in the progenitor echo realm qualification event for the
 * Pillar Creation tier. The CF-realm player can interact with the dialogue UI
 * (history, inventory, consumables) but clicking Continue does not progress,
 * and only a manual save/load clears the stall.
 *
 * Drives a REAL store through `initEvent` + repeated `advanceEvent` so the
 * full processAdvance pipeline (per-step handlers, doSingleAdvance loop, and
 * the look-ahead that pulls a trailing non-interactive step onto the end of
 * the event) runs verbatim, the same way a player clicking "Continue" does.
 * The earlier draft of this test mocked `forceRefreshAllBuildings` because
 * the real helper threw on the frozen locations map; the fix to
 * `forceRefreshAllBuildings` makes the real implementation safe, so this
 * test now exercises the full path end to end.
 */
import { describe, expect, it, beforeEach, vi } from 'vitest';
import { configureStore } from '@reduxjs/toolkit';
import { rootReducer } from '../../store';
import {
  initEvent,
  advanceEvent,
} from '../../store/slices/event/eventSlice';
import { setFlags } from '../../store/slices/gameDataSlice';
import { isEventAtEnd } from '../../screens/event/isEventAtEnd';
import { progenitorEchoRealmQualificationSteps } from './progenitorEchoRealmQualification';
import { tournamentWinsAtRealmFlag } from '../quests/questFlags';
import type { EventStep, GameEvent } from '../../types/event';
import type { PlayerEntity } from '../../types/entity';

type Store = ReturnType<typeof makeStore>;

const makeStore = () =>
  configureStore({
    reducer: rootReducer,
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware({ serializableCheck: false, immutableCheck: false }),
  });

const STOP_KINDS = new Set([
  'choice',
  'combat',
  'fightCharacter',
  'crafting',
  'dualCultivation',
  'tournament',
  'stoneCutting',
  'formationPuzzle',
  'auction',
  'tradeWithCharacter',
  'giveItem',
  'raiseHiddenPotential',
  'studyItem',
]);

const currentStep = (store: Store): EventStep | undefined => {
  const { eventStepStack, indexStack } = store.getState().gameEvent;
  if (!eventStepStack.length || !indexStack.length) return undefined;
  return eventStepStack[eventStepStack.length - 1][indexStack[indexStack.length - 1]];
};

const atEnd = (store: Store): boolean => {
  const { eventStepStack, indexStack } = store.getState().gameEvent;
  return isEventAtEnd(eventStepStack, indexStack);
};

const drainToStop = (store: Store, max = 200) => {
  for (let i = 0; i < max; i++) {
    const kind = currentStep(store)?.kind;
    if (atEnd(store) || (kind && STOP_KINDS.has(kind))) return;
    store.dispatch(advanceEvent());
  }
  throw new Error(
    'drainToStop: event never reached a stopping point or the end',
  );
};

const PC_FLAG = tournamentWinsAtRealmFlag(5);

describe('progenitorEchoRealmQualificationSteps - PC shop unlock (issue #9125)', () => {
  let store: Store;

  beforeEach(() => {
    vi.restoreAllMocks();
    store = makeStore();
  });

  it('advances the CF player past the senior merchants speech and grants PC shop access', () => {
    store.dispatch(
      setFlags({
        realm: 4,
        [PC_FLAG]: 3,
        progenitorEchoWinYear: 0,
      }),
    );

    const steps = progenitorEchoRealmQualificationSteps('pillarCreation');
    const gameEvent: GameEvent = { location: 'Test Grounds', steps };

    store.dispatch(
      initEvent({
        player: store.getState().player.player as PlayerEntity,
        gameEvent,
      }),
    );

    drainToStop(store);

    expect(atEnd(store)).toBe(true);
    expect(store.getState().player.player.contentRealmOverride).toBe(
      'pillarCreation',
    );
  });
});
