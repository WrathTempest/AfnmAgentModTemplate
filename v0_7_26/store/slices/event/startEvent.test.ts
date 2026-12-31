import { describe, expect, it, vi } from 'vitest';
import type { ThunkDispatch, Action } from '@reduxjs/toolkit';
import { initEvent, startEvent } from './eventSlice';
import type { RootState } from '../..';
import type { PlayerEntity } from '../../../types/entity';
import type { GameEvent } from '../../../types/event';
import { addMetric } from '../../../util/playerMetrics';

vi.mock('../../../util/playerMetrics', () => ({ addMetric: vi.fn() }));

/**
 * Regression tests for the "empty text box / fight-craft never opens / task
 * still consumed" bug.
 *
 * The unguarded pattern `dispatch(initEvent(...)); dispatch(advanceEvent());`
 * is broken when an event is already active: `initEvent` silently refuses to
 * overwrite the active event, but the `advanceEvent()` still runs and advances
 * that OTHER event, while the caller's own side-effects fire against an event
 * that never started. `startEvent` must not init or advance anything when an
 * event is already active, and must report whether the event actually started.
 */

const player = { forename: 'Test', surname: 'Player' } as unknown as PlayerEntity;

const gameEvent: GameEvent = {
  location: 'Somewhere',
  steps: [{ kind: 'text', text: 'A thing happens.' }],
};

const makeHarness = (activeEvent: boolean) => {
  const dispatched: Action[] = [];
  const dispatch = ((action: Action) => {
    dispatched.push(action);
    return action;
  }) as unknown as ThunkDispatch<RootState, unknown, Action>;

  const state = {
    gameEvent: { gameEvent: activeEvent ? { location: 'Elsewhere', steps: [] } : undefined },
    quests: { quests: [] },
  } as unknown as RootState;

  const getState = () => state;

  return { dispatch, getState, dispatched };
};

describe('startEvent', () => {
  it('records one encounter for a tagged event only when the event actually starts', () => {
    vi.mocked(addMetric).mockClear();
    const tagged = { ...gameEvent, recapMetric: 'shiaoGianHarassment' };
    const blocked = makeHarness(true);
    startEvent({ player, gameEvent: tagged })(blocked.dispatch, blocked.getState, undefined);
    expect(addMetric).not.toHaveBeenCalled();
    const accepted = makeHarness(false);
    startEvent({ player, gameEvent: tagged })(accepted.dispatch, accepted.getState, undefined);
    expect(vi.mocked(addMetric).mock.calls).toEqual([['shiaoGianHarassment', 1]]);
  });
  it('does not init or advance anything when another event is already active', () => {
    const { dispatch, getState, dispatched } = makeHarness(true);

    const started = startEvent({ player, gameEvent })(dispatch, getState, undefined);

    expect(started).toBe(false);
    // Nothing dispatched: no initEvent (which would be dropped anyway) and,
    // critically, no advanceEvent that would corrupt the already-active event.
    expect(dispatched).toHaveLength(0);
  });

  it('inits and advances the event when none is active', () => {
    const { dispatch, getState, dispatched } = makeHarness(false);

    const started = startEvent({ player, gameEvent })(dispatch, getState, undefined);

    expect(started).toBe(true);

    const init = dispatched.find(initEvent.match);
    expect(init).toBeDefined();
    expect(init!.payload.gameEvent).toEqual(gameEvent);

    // initEvent (plain action) plus the advanceEvent thunk.
    expect(dispatched).toHaveLength(2);
    expect(typeof dispatched[1]).toBe('function');
  });

  it('forwards the source quest so it is attached only when the event starts', () => {
    const { dispatch, getState, dispatched } = makeHarness(false);

    startEvent({ player, gameEvent, quest: { name: 'A Quest', index: 0 } })(
      dispatch,
      getState,
      undefined,
    );

    const init = dispatched.find(initEvent.match);
    expect(init!.payload.quest).toEqual({ name: 'A Quest', index: 0 });
  });
});
