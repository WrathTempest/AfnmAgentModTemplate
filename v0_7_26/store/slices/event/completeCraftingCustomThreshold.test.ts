import { describe, expect, it, beforeEach } from 'vitest';
import { configureStore } from '@reduxjs/toolkit';
import { rootReducer } from '../..';
import { initEvent, advanceEvent, completeCrafting } from './eventSlice';
import { setCraftResult } from '../crafting/craftingSlice';
import { setFlags } from '../gameDataSlice';
import type { CraftingStep, EventStep, GameEvent } from '../../../types/event';
import type { PlayerEntity } from '../../../types/entity';
import type { CraftingResult } from '../../../types/craftingState';
import { t } from '../../../util/translation';

/**
 * A crafting step's custom threshold is scored on the quality tiers the piece reached,
 * not on the tier it landed in, and clearing it takes the craft out of the ordinary
 * branches: its own steps run in place of the sublime ones.
 *
 * These drive a real store through the thunks the crafting UI dispatches, so the whole
 * completeCrafting path runs verbatim, including the event-state snapshot the crafting
 * step handler takes on the way in.
 */

type Store = ReturnType<typeof makeStore>;

const makeStore = () =>
  configureStore({
    reducer: rootReducer,
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware({ serializableCheck: false, immutableCheck: false }),
  });

const historyText = (store: Store): string =>
  store
    .getState()
    .gameEvent.textHistory.map((h) => t(h.text))
    .join('\n');

const craftingStep = (customThreshold?: CraftingStep['customThreshold']): CraftingStep => ({
  kind: 'crafting',
  recipe: 'Test Recipe',
  basicCraftSkill: 1,
  perfectCraftSkill: 2,
  customThreshold,
  sublime: [{ kind: 'text', text: 'THE SUBLIME BRANCH' }],
  perfect: [{ kind: 'text', text: 'THE PERFECT BRANCH' }],
  basic: [{ kind: 'text', text: 'THE BASIC BRANCH' }],
  failed: [{ kind: 'text', text: 'THE FAILED BRANCH' }],
});

const threshold = (mark: number): NonNullable<CraftingStep['customThreshold']> => ({
  name: 'Judges',
  threshold: mark,
  steps: [{ kind: 'text', text: 'THE JUDGES BRANCH' }],
});

/** Mount an event on the crafting step, the way the crafting screen is entered. */
const mount = (store: Store, steps: EventStep[]) => {
  store.dispatch(setFlags({}));
  const gameEvent: GameEvent = { location: 'Test Grounds', steps };
  store.dispatch(initEvent({ player: store.getState().player.player as PlayerEntity, gameEvent }));
  store.dispatch(advanceEvent());
};

/** Finish the craft the way CraftCompleteDialog does: record the result, then complete. */
const finishCraft = (store: Store, result: CraftingResult) => {
  store.dispatch(setCraftResult(result));
  store.dispatch(completeCrafting(result.state));
  // The injected branch is pushed onto the step stack; one more advance plays its first
  // step into the history the same way a player clicking Continue would.
  store.dispatch(advanceEvent());
};

const sublimeResult = (qualityTiers: number): CraftingResult => ({
  state: 'sublime',
  item: { name: 'Test Result' },
  refund: [],
  qualityTiers,
});

let store: Store;
beforeEach(() => {
  store = makeStore();
});

describe('completeCrafting with a custom threshold', () => {
  it('runs the threshold steps instead of the sublime ones once the mark is cleared', () => {
    mount(store, [craftingStep(threshold(3))]);

    finishCraft(store, sublimeResult(5));

    expect(historyText(store)).toContain('THE JUDGES BRANCH');
    expect(historyText(store)).not.toContain('THE SUBLIME BRANCH');
  });

  it('counts a craft that lands exactly on the mark as having cleared it', () => {
    mount(store, [craftingStep(threshold(3))]);

    finishCraft(store, sublimeResult(3));

    expect(historyText(store)).toContain('THE JUDGES BRANCH');
    expect(historyText(store)).not.toContain('THE SUBLIME BRANCH');
  });

  it('falls back to the sublime steps when the craft is short of the mark', () => {
    mount(store, [craftingStep(threshold(3))]);

    finishCraft(store, sublimeResult(2));

    expect(historyText(store)).toContain('THE SUBLIME BRANCH');
    expect(historyText(store)).not.toContain('THE JUDGES BRANCH');
  });

  it('scores the mark on quality, so a craft that never reached sublime can clear it', () => {
    // The mark counts quality tiers, which a perfect craft on a recipe with no sublime
    // item still banks. Scoring off the tier instead would lock the branch away behind a
    // result the recipe cannot produce.
    mount(store, [craftingStep(threshold(2))]);

    finishCraft(store, { state: 'perfect', item: { name: 'Test Result' }, refund: [], qualityTiers: 2 });

    expect(historyText(store)).toContain('THE JUDGES BRANCH');
    expect(historyText(store)).not.toContain('THE PERFECT BRANCH');
  });

  it('requires the sublime tier when the mark explicitly calls for it', () => {
    mount(store, [craftingStep({ ...threshold(3), requiresSublime: true })]);

    finishCraft(store, {
      state: 'perfect',
      item: { name: 'Test Result' },
      refund: [],
      qualityTiers: 5,
    });

    expect(historyText(store)).toContain('THE PERFECT BRANCH');
    expect(historyText(store)).not.toContain('THE JUDGES BRANCH');
  });

  it('accepts a sublime craft that reaches a required sublime mark', () => {
    mount(store, [craftingStep({ ...threshold(5), requiresSublime: true })]);

    finishCraft(store, sublimeResult(5));

    expect(historyText(store)).toContain('THE JUDGES BRANCH');
    expect(historyText(store)).not.toContain('THE SUBLIME BRANCH');
  });

  it('leaves a failed craft on the failed steps whatever quality was recorded', () => {
    mount(store, [craftingStep(threshold(3))]);

    finishCraft(store, { state: 'failed', refund: [], qualityTiers: 5 });

    expect(historyText(store)).toContain('THE FAILED BRANCH');
    expect(historyText(store)).not.toContain('THE JUDGES BRANCH');
  });

  it('leaves a step with no custom threshold on the sublime steps', () => {
    mount(store, [craftingStep(undefined)]);

    finishCraft(store, sublimeResult(5));

    expect(historyText(store)).toContain('THE SUBLIME BRANCH');
  });
});
