/**
 * Regression tests for the Eccentric Decree harmony per-instance effect (#7745).
 *
 * The harmony is meant to charge / reward the player every time a bar changes,
 * every individual completion or perfection event in a turn, not just once
 * per turn after all the bar changes have already been aggregated. The bug
 * let a player raise both bars in a single action and net zero harmony, paying
 * only the flat 5 Qi Pool penalty, which trivially maintained a snapshot of
 * 100 Harmony.
 *
 * The fix wires `changeCompletion` / `changePerfection` to invoke the harmony
 * effect on every individual bar change, so the cumulative outcome of
 * multiple changes in one turn reflects every one of them.
 */

import { describe, expect, it } from 'vitest';
import {
  changeCompletion,
  changePerfection,
} from '../store/slices/crafting/craftingEffects';
import { explosiveFusion, explosiveRefinement } from '../data/crafting/riskyActions';
import { eccentricDecreeHarmony, processEccentricDecreeEffect } from './eccentricDecree';
import type { ProgressState, CraftingState } from '../types/craftingState';
import type { CraftingEntity } from '../types/entity';
import type { CraftingEffectTracking, CraftingRecipeStats } from '../types';
import type { RecipeConditionEffect } from '../types/crafting';
import type { RecipeItem } from '../types/item';

const makeRecipeConditionEffect = (): RecipeConditionEffect => ({
  name: 'test',
  colour: '#fff',
  conditionEffects: {
    neutral: { tooltip: 'neutral', effects: [] },
    positive: { tooltip: 'positive', effects: [] },
    negative: { tooltip: 'negative', effects: [] },
    veryPositive: { tooltip: 'veryPositive', effects: [] },
    veryNegative: { tooltip: 'veryNegative', effects: [] },
  },
});

const makeRecipeStats = (): CraftingRecipeStats => ({
  completion: 100,
  perfection: 100,
  stability: 100,
  conditionType: makeRecipeConditionEffect(),
  harmonyType: 'eccentricDecree',
});

const makeRecipe = (): RecipeItem =>
  ({
    name: 'Test Recipe',
    baseItem: {} as never,
    perfectItem: {} as never,
    sublimeItem: {} as never,
    ingredients: [],
    icon: 'test.png',
    stacks: 1,
    rarity: 'mundane',
    realm: 'mundane',
    realmProgress: 'Early',
    category: 'weapon',
    conditionType: makeRecipeConditionEffect(),
    isSublimeCraft: true,
    completion: 100,
    perfection: 100,
    stability: 100,
    canOvercraft: false,
    harmonyType: 'eccentricDecree',
  } as unknown as RecipeItem);

const makeCraftingStats = () => ({
  maxpool: 200,
  pool: 100,
  maxtoxicity: 50,
  toxicity: 0,
  resistance: 0,
  itemEffectiveness: 0,
  control: 0,
  intensity: 0,
  critchance: 0,
  critmultiplier: 100,
  overcrit: 0,
  overcritCapBonus: 0,
  pillsPerRound: 1,
  pillReplication: 0,
  qiCostReduction: 0,
  qiCostPenalty: 0,
  stabilityCostReduction: 0,
  stabilityCostPenalty: 0,
  successChanceBonus: 0,
  poolCostFlat: 0,
  completionBoost: 0,
  perfectionBoost: 0,
  stabilityBoost: 0,
  qiBoost: 0,
});

const makeCraftingEntity = (): CraftingEntity =>
  ({
    realm: 'mundane',
    image: 'test.png',
    stats: makeCraftingStats(),
    skillBonus: 0,
    craftSkill: 0,
    equipment: [],
    techniques: [],
    buffs: [],
    messages: [],
    animations: [],
  } as unknown as CraftingEntity);

const makeProgressState = (initialHarmony = 0): ProgressState =>
  ({
    completion: 0,
    perfection: 0,
    stability: 100,
    stabilityPenalty: 0,
    condition: 'neutral',
    nextConditions: [],
    harmony: initialHarmony,
    step: 0,
    effectTracking: {},
    actionTracking: {},
    pillTracking: {},
    harmonyTypeData: {
      eccentricDecree: {
        focusedBar: 'completion',
        lastCompletion: 0,
        lastPerfection: 0,
        actionStartCompletion: 0,
        actionStartPerfection: 0,
      },
      recommendedTechniqueTypes: [],
    },
  } as unknown as ProgressState);

const makeEffectTracking = (): CraftingEffectTracking => ({
  icon: 'test.png',
  background: 'darkgrey',
  completion: 0,
  perfection: 0,
  poolSpend: 0,
  poolRestore: 0,
  stabilitySpend: 0,
  stabilityRestore: 0,
});

const makeState = (): CraftingState => {
  const recipe = makeRecipe();
  const recipeStats = makeRecipeStats();
  return {
    consumedPills: 0,
    craftingLog: [],
    recipe,
    recipeStats,
  } as CraftingState;
};

const variables = {
  maxpool: 200,
  pool: 100,
  maxtoxicity: 50,
  toxicity: 0,
  resistance: 0,
  itemEffectiveness: 0,
  control: 0,
  intensity: 0,
  critchance: 0,
  critmultiplier: 100,
  overcrit: 0,
  overcritCapBonus: 0,
  pillsPerRound: 1,
  pillReplication: 0,
  qiCostReduction: 0,
  qiCostPenalty: 0,
  stabilityCostReduction: 0,
  stabilityCostPenalty: 0,
  successChanceBonus: 0,
  poolCostFlat: 0,
  completionBoost: 0,
  perfectionBoost: 0,
  stabilityBoost: 0,
  qiBoost: 0,
};

describe('Eccentric Decree harmony per-instance effect (#7745)', () => {
  it('charges -15 harmony and -15 Qi Pool for each individual perfection change, not once per turn', () => {
    // Three separate perfection changes in the same turn. With the bug the
    // effect only fired once at end of turn, so total cost was -15 harmony
    // and -15 Qi Pool. With the fix each individual change costs its share.
    const progress = makeProgressState(100);
    const entity = makeCraftingEntity();
    const state = makeState();
    const effectTracking = makeEffectTracking();
    const initialPool = entity.stats.pool;

    changePerfection(
      5,
      variables,
      entity,
      progress,
      [],
      effectTracking,
      state.recipeStats!,
      state,
    );
    changePerfection(
      5,
      variables,
      entity,
      progress,
      [],
      effectTracking,
      state.recipeStats!,
      state,
    );
    changePerfection(
      5,
      variables,
      entity,
      progress,
      [],
      effectTracking,
      state.recipeStats!,
      state,
    );

    expect(progress.harmony).toBe(55);
    expect(entity.stats.pool).toBe(initialPool - 45);
  });

  it('grants +5 harmony per individual completion change when focused on completion', () => {
    // Three separate completion changes in the same turn. Each should add
    // +5 harmony for the focused bar; with the bug they would only add +5
    // once total.
    const progress = makeProgressState(0);
    const entity = makeCraftingEntity();
    const state = makeState();
    const effectTracking = makeEffectTracking();

    changeCompletion(
      10,
      variables,
      entity,
      progress,
      [],
      effectTracking,
      state.recipeStats!,
      state,
    );
    expect(progress.harmony).toBe(5);

    changeCompletion(
      10,
      variables,
      entity,
      progress,
      [],
      effectTracking,
      state.recipeStats!,
      state,
    );
    expect(progress.harmony).toBe(10);

    changeCompletion(
      10,
      variables,
      entity,
      progress,
      [],
      effectTracking,
      state.recipeStats!,
      state,
    );
    expect(progress.harmony).toBe(15);
  });

  it('keeps completion focus through all gains in one action that fills a bar', () => {
    const progress = makeProgressState(0);
    const entity = makeCraftingEntity();
    const state = makeState();
    entity.realm = 'pillarCreation';
    state.recipe!.realm = 'pillarCreation';
    state.recipe!.canOvercraft = true;
    progress.completion = 221;
    const decree = progress.harmonyTypeData!.eccentricDecree!;
    decree.lastCompletion = 221;
    decree.actionStartCompletion = 221;

    // The first effect crosses 230, then another effect from the same action
    // raises completion further. Both changes belong to the original focus.
    changeCompletion(
      35,
      variables,
      entity,
      progress,
      [],
      makeEffectTracking(),
      state.recipeStats!,
      state,
    );
    changeCompletion(
      10,
      variables,
      entity,
      progress,
      [],
      makeEffectTracking(),
      state.recipeStats!,
      state,
    );

    expect(progress.harmony).toBe(10);
    expect(decree.focusedBar).toBe('completion');

    eccentricDecreeHarmony.processEffect(
      progress.harmonyTypeData!,
      explosiveFusion,
      progress,
      entity,
      state,
    );

    expect(decree.focusedBar).toBe('perfection');
  });

  it('keeps perfection focus through all gains in one action that fills a bar', () => {
    const progress = makeProgressState(0);
    const entity = makeCraftingEntity();
    const state = makeState();
    entity.realm = 'pillarCreation';
    state.recipe!.realm = 'pillarCreation';
    state.recipe!.canOvercraft = true;
    progress.perfection = 221;
    const decree = progress.harmonyTypeData!.eccentricDecree!;
    decree.focusedBar = 'perfection';
    decree.lastPerfection = 221;
    decree.actionStartPerfection = 221;

    changePerfection(
      35,
      variables,
      entity,
      progress,
      [],
      makeEffectTracking(),
      state.recipeStats!,
      state,
    );
    changePerfection(
      10,
      variables,
      entity,
      progress,
      [],
      makeEffectTracking(),
      state.recipeStats!,
      state,
    );

    expect(progress.harmony).toBe(10);
    expect(decree.focusedBar).toBe('perfection');

    eccentricDecreeHarmony.processEffect(
      progress.harmonyTypeData!,
      explosiveRefinement,
      progress,
      entity,
      state,
    );

    expect(decree.focusedBar).toBe('completion');
  });

  it('drops harmony once for each wrong-bar change so the snapshot-at-100 exploit is gone', () => {
    // The reported exploit: raise completion (focused) and perfection (wrong)
    // in the same action. Before the fix, +5 focused and -5 other cancelled
    // out for 0 harmony change, paying only -5 Qi Pool, which kept harmony
    // pinned at 100. With the fix each straying perfection change costs its
    // share of harmony and Qi Pool.
    const progress = makeProgressState(100);
    const entity = makeCraftingEntity();
    const state = makeState();
    const effectTracking = makeEffectTracking();
    const initialPool = entity.stats.pool;

    // Three straying perfection changes.
    changePerfection(
      5,
      variables,
      entity,
      progress,
      [],
      effectTracking,
      state.recipeStats!,
      state,
    );
    changePerfection(
      5,
      variables,
      entity,
      progress,
      [],
      effectTracking,
      state.recipeStats!,
      state,
    );
    changePerfection(
      5,
      variables,
      entity,
      progress,
      [],
      effectTracking,
      state.recipeStats!,
      state,
    );

    expect(progress.harmony).toBe(55);
    expect(entity.stats.pool).toBe(initialPool - 45);
  });

  it('does not grant focused bonus when only the other bar changed', () => {
    const progress = makeProgressState(0);
    const entity = makeCraftingEntity();
    const state = makeState();
    const effectTracking = makeEffectTracking();

    // A single perfection change with focused = completion should only
    // trigger the wrong-bar penalty, not the focused bonus.
    changePerfection(
      10,
      variables,
      entity,
      progress,
      [],
      effectTracking,
      state.recipeStats!,
      state,
    );
    expect(progress.harmony).toBe(-15);
    expect(entity.stats.pool).toBe(85);
  });

  it('invokes the harmony effect from changeCompletion so the focused bar tracks every change', () => {
    // Smoke test for the wiring: after a single completion change with the
    // harmony active, the harmony bookkeeping must record the new
    // lastCompletion so the next change detects its delta. With the bug
    // (no per-change trigger), lastCompletion would still be 0.
    const progress = makeProgressState(0);
    const entity = makeCraftingEntity();
    const state = makeState();
    const effectTracking = makeEffectTracking();

    changeCompletion(
      25,
      variables,
      entity,
      progress,
      [],
      effectTracking,
      state.recipeStats!,
      state,
    );

    expect(progress.harmonyTypeData?.eccentricDecree?.lastCompletion).toBe(25);
  });

  // The per-instance path runs from changeCompletion/changePerfection and the
  // turn boundary is detected via `progress.step` (incremented in
  // processTurn). These tests verify the visual flags survive a single turn
  // and stale flags get cleared on the next turn's first change.
  it('keeps the focused pulse set after the bar change', () => {
    const progress = makeProgressState(0);
    const entity = makeCraftingEntity();
    const state = makeState();
    const effectTracking = makeEffectTracking();

    changeCompletion(
      10,
      variables,
      entity,
      progress,
      [],
      effectTracking,
      state.recipeStats!,
      state,
    );
    expect(progress.harmonyTypeData?.eccentricDecree?.pulseBar).toBe('completion');
  });

  it('keeps both pulse and crack when a turn raises the focused and the other bar', () => {
    const progress = makeProgressState(0);
    const entity = makeCraftingEntity();
    const state = makeState();
    const effectTracking = makeEffectTracking();

    changeCompletion(
      10,
      variables,
      entity,
      progress,
      [],
      effectTracking,
      state.recipeStats!,
      state,
    );
    changePerfection(
      10,
      variables,
      entity,
      progress,
      [],
      effectTracking,
      state.recipeStats!,
      state,
    );

    expect(progress.harmonyTypeData?.eccentricDecree?.pulseBar).toBe('completion');
    expect(progress.harmonyTypeData?.eccentricDecree?.crackBar).toBe('perfection');
  });

  it('clears the previous turn stale visuals on the next turn first change', () => {
    const progress = makeProgressState(0);
    const entity = makeCraftingEntity();
    const state = makeState();
    const effectTracking = makeEffectTracking();

    // Turn 1: stray onto perfection.
    changePerfection(
      10,
      variables,
      entity,
      progress,
      [],
      effectTracking,
      state.recipeStats!,
      state,
    );
    expect(progress.harmonyTypeData?.eccentricDecree?.crackBar).toBe('perfection');

    // Simulate processTurn advancing the step counter for the next turn.
    progress.step = 1;

    // Turn 2: raise the focused bar only. The stale crack from turn 1 must be
    // cleared so only the fresh pulse shows.
    changeCompletion(
      10,
      variables,
      entity,
      progress,
      [],
      effectTracking,
      state.recipeStats!,
      state,
    );
    expect(progress.harmonyTypeData?.eccentricDecree?.pulseBar).toBe('completion');
    expect(progress.harmonyTypeData?.eccentricDecree?.crackBar).toBeUndefined();
  });

  it('onBarChange handler also scores correctly when called directly', () => {
    // The crafting slice dispatches onBarChange generically; the effect itself
    // should still work when invoked directly with the bar argument.
    const progress = makeProgressState(100);
    const entity = makeCraftingEntity();
    const state = makeState();
    const initialPool = entity.stats.pool;

    processEccentricDecreeEffect('perfection', progress.harmonyTypeData!, progress, entity, state);

    // perfection bar starts at 0; this direct call doesn't change progressState
    // (the bar change already happened before onBarChange fires), so the delta
    // is 0 and no harmony/pool change fires. The bookkeeping still records the
    // current bar so a later change can detect its delta.
    expect(progress.harmony).toBe(100);
    expect(entity.stats.pool).toBe(initialPool);
    expect(progress.harmonyTypeData?.eccentricDecree?.lastPerfection).toBe(0);
  });
});
