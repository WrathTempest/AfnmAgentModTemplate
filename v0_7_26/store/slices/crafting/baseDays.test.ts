/**
 * Tests for the `baseDays` field on CraftingState (issue #8867).
 *
 * The day-cost speedup used to be priced at Begin Craft from the player's
 * previous best completion. The fix moves the day advance to Craft Completion
 * so the speedup reflects what the player achieved in THIS craft. RecipesComponent
 * captures the unscaled day cost as `baseDays` via `initCrafting` and
 * CraftCompleteDialog reads it back when pricing the actual day advance.
 *
 * These tests pin the lifecycle of `baseDays` in the slice so a future refactor
 * cannot accidentally regress the Begin → Completion handoff.
 */
import { configureStore } from '@reduxjs/toolkit';
import { describe, expect, it } from 'vitest';
import { rootReducer } from '../..';
import {
  initCrafting,
  finishCrafting,
  clearCrafting,
  setCraftResult,
} from './craftingSlice';
import type { CraftingEntity } from '../../../types/entity';
import type { RecipeItem } from '../../../types/item';

const makePlayer = (): CraftingEntity =>
  ({
    realm: 'bodyForging',
    image: '',
    stats: {
      pool: 0,
      maxpool: 0,
      stability: 0,
      maxstability: 0,
      toxicity: 0,
      maxtoxicity: 0,
      qiDroplets: 0,
      maxqiDroplets: 0,
      control: 0,
      intensity: 0,
      completion: 0,
      perfection: 0,
      qiCostReduction: 0,
      qiCostPenalty: 0,
      stabilityCostReduction: 0,
      stabilityCostPenalty: 0,
    },
    skillBonus: 0,
    craftSkill: 0,
    equipment: [],
    techniques: [],
    buffs: [],
    messages: [],
    animations: [],
  }) as unknown as CraftingEntity;

const makeRecipe = (): RecipeItem =>
  ({
    name: 'Test Recipe',
    kind: 'recipe',
    displayName: { key: 'Test Recipe' },
    realm: 'bodyForging',
    baseItem: { name: 'Test Item', kind: 'weapon' },
    perfectItem: { name: 'Test Item', kind: 'weapon' },
    ingredients: [],
    completion: 100,
    perfection: 100,
    stability: 100,
    conditionType: { name: 'neutral', effects: {} },
    canOvercraft: false,
    isOvercraft: false,
    days: 10,
  }) as unknown as RecipeItem;

const makeStore = () =>
  configureStore({
    reducer: rootReducer,
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware({ serializableCheck: false, immutableCheck: false }),
  });

describe('crafting baseDays (issue #8867)', () => {
  it('starts undefined so stale state never leaks into a new craft', () => {
    const store = makeStore();
    expect(store.getState().crafting.baseDays).toBeUndefined();
  });

  it('captures the unscaled day cost from Begin Craft so Completion can re-price it', () => {
    const store = makeStore();
    store.dispatch(
      initCrafting({
        player: makePlayer(),
        recipe: makeRecipe(),
        gameFlags: {},
        baseDays: 14,
      }),
    );

    // The Begin Craft dispatch no longer advances the calendar itself (that
    // moved to Craft Completion). It only records the pre-speedup day cost
    // so the completion-time dispatch can re-price it against this craft's
    // `progressState.completion`.
    expect(store.getState().crafting.baseDays).toBe(14);
  });

  it('lets omit baseDays for training-mode crafts which never consume days', () => {
    const store = makeStore();
    store.dispatch(
      initCrafting({
        player: makePlayer(),
        recipe: makeRecipe(),
        gameFlags: {},
      }),
    );

    expect(store.getState().crafting.baseDays).toBeUndefined();
  });

  it('clears baseDays on finishCrafting so the next craft starts fresh', () => {
    const store = makeStore();
    store.dispatch(
      initCrafting({
        player: makePlayer(),
        recipe: makeRecipe(),
        gameFlags: {},
        baseDays: 10,
      }),
    );

    // Simulate the craft having produced a result (CraftCompleteDialog checks
    // this before deciding to dispatch its day-advance).
    store.dispatch(
      setCraftResult({ state: 'basic', item: { name: 'Test Item' }, refund: [] }),
    );

    store.dispatch(finishCrafting());

    expect(store.getState().crafting.baseDays).toBeUndefined();
  });

  it('clears baseDays on clearCrafting so a cancelled craft leaves nothing behind', () => {
    const store = makeStore();
    store.dispatch(
      initCrafting({
        player: makePlayer(),
        recipe: makeRecipe(),
        gameFlags: {},
        baseDays: 10,
      }),
    );

    store.dispatch(clearCrafting());

    expect(store.getState().crafting.baseDays).toBeUndefined();
  });
});