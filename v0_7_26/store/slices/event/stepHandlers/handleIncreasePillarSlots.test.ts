import { describe, it, expect } from 'vitest';
import type { RootState } from '../../..';
import type { BreakthroughState } from '../../../../types/breakthrough';
import type { IncreasePillarSlotsStep } from '../../../../types/event';
import { handleIncreasePillarSlots } from './handleIncreasePillarSlots';

/**
 * Regression test for issue #7364: the pillar size increase message must stay
 * visible in the dialog window, not be pushed straight into the history. The
 * IncreasePillarSlotsStep type's own doc comment promises the player feedback
 * for the reward; returning `true` from this handler caused `doSingleAdvance`
 * to consume the step (and the look-ahead to pull the trailing text step
 * forward), so the gold line never reached the dialog window and the player
 * never saw that their pillar grew.
 */

type PillarCreationState = NonNullable<BreakthroughState['pillarCreation']>;

const makeState = (
  flags: Record<string, number> = {},
  pillarCreation?: PillarCreationState,
): RootState =>
  ({
    gameData: { flags },
    // No `pillarCreation` key means the player has never reached Pillar
    // Creation, so their breakthrough state has no pillar yet.
    breakthrough: pillarCreation ? { pillarCreation } : {},
    gameEvent: { textHistory: [] },
  }) as unknown as RootState;

const step = (amount: string): IncreasePillarSlotsStep =>
  ({ kind: 'increasePillarSlots', amount }) as IncreasePillarSlotsStep;

describe('handleIncreasePillarSlots - dialog visibility (issue #7364)', () => {
  it('does not signal auto-advance, so the reward stays in the dialog', () => {
    // `false`/void here lets the dialog window render the gold line and forces
    // the player to click Continue to move past it, matching the behaviour of
    // other reward handlers (handleQi, handleMoney, handleReputation).
    const result = handleIncreasePillarSlots(makeState(), step('1'), {});

    expect(result).toBeFalsy();
  });

  it('still pushes the gold line when pillar grows below the cap', () => {
    const state = makeState();
    handleIncreasePillarSlots(state, step('1'), {});

    expect(state.gameEvent.textHistory).toHaveLength(2);
    expect(state.gameEvent.textHistory[0].text).toContain(
      'The maximum size of your pillar has grown',
    );
    expect(state.gameEvent.textHistory[1].text).toBe(
      'Bonus pillar tiles: <num>1</num> / <num>10</num>',
    );
  });

  it('still pushes the cap-reached line when pillar is already at the cap', () => {
    const state = makeState({ bonusTiles: 10 });
    handleIncreasePillarSlots(state, step('1'), {});

    expect(state.gameEvent.textHistory).toHaveLength(2);
    expect(state.gameEvent.textHistory[0].text).toContain(
      'The maximum size of your pillar can grow no further.',
    );
    expect(state.gameEvent.textHistory[1].text).toBe(
      'Bonus pillar tiles: <num>10</num> / <num>10</num>',
    );
  });
});

describe('handleIncreasePillarSlots - deferred storage before Pillar Creation', () => {
  it('records the increase in the bonusTiles flag when the player has no pillar yet', () => {
    // No `pillarCreation` in breakthrough state => player is not in PC.
    const state = makeState();
    handleIncreasePillarSlots(state, step('3'), {});

    expect(state.gameData.flags.bonusTiles).toBe(3);
    expect(state.breakthrough.pillarCreation).toBeUndefined();
  });

  it('accumulates across multiple procs while still not in PC', () => {
    const state = makeState();
    handleIncreasePillarSlots(state, step('2'), {});
    handleIncreasePillarSlots(state, step('3'), {});

    expect(state.gameData.flags.bonusTiles).toBe(5);
    expect(state.breakthrough.pillarCreation).toBeUndefined();
  });

  it('only stores up to the cap when a pre-PC proc would overshoot it', () => {
    // Already granted 8 (e.g. from earlier events/pills); a +4 proc must clamp
    // the stored gain to the 2 remaining tiles, not defer a full 4.
    const state = makeState({ bonusTiles: 8 });
    handleIncreasePillarSlots(state, step('4'), {});

    expect(state.gameData.flags.bonusTiles).toBe(10);
    expect(state.breakthrough.pillarCreation).toBeUndefined();
  });

  it('does not store more tiles once the cap was already reached before PC', () => {
    const state = makeState({ bonusTiles: 10 });
    handleIncreasePillarSlots(state, step('1'), {});

    expect(state.gameData.flags.bonusTiles).toBe(10);
    // Capped procs must not seed a spurious pillar / tilePool.
    expect(state.breakthrough.pillarCreation).toBeUndefined();
  });

  it('adds onto an existing pillar without clobbering placed grid or shards once in PC', () => {
    const state = makeState(
      { bonusTiles: 4 },
      {
        grid: ['a', 'b', 'c'],
        shards: [{ shard: 'heavensTouch', pos: { x: 0, y: 1, rotation: 0 } }],
        activatedShards: [{ shardId: 's1', position: '0,0' }],
        expansionQiSpent: 0,
      },
    );
    handleIncreasePillarSlots(state, step('2'), {});

    expect(state.gameData.flags.bonusTiles).toBe(6);
    expect(state.breakthrough.pillarCreation?.expansionQiSpent).toBe(0);
    expect(state.breakthrough.pillarCreation?.grid).toEqual(['a', 'b', 'c']);
    expect(state.breakthrough.pillarCreation?.shards).toHaveLength(1);
    expect(state.breakthrough.pillarCreation?.activatedShards).toHaveLength(1);
  });
});
