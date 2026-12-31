/**
 * Tests for the True Bifang Flame's incandescent line.
 *
 * The flame records the largest share of a recipe any single action has
 * completed, one True Blaze per 1%, and pays that back as Qi Control. Because
 * Control is what drives perfection, an intensity-heavy craft ends up perfecting
 * well: the flame converts heat into precision rather than more heat.
 *
 * Each tier keeps everything below it and adds one thing:
 *   Consuming  record the peak, +3% Control per True Blaze
 *   V          fusion actions also pay perfection per True Blaze
 *   VI         every action pays, not just fusion
 */

import { describe, expect, it } from 'vitest';

// Importing turnHandling registers the crafting trigger dispatcher, as the
// slice and the action-preview simulation do.
import '../../../store/slices/crafting/turnHandling';

import { doExecuteBuff, doExecuteTechnique } from '../../../store/slices/crafting/craftingActions';
import { createBuff } from '../../../store/slices/crafting/craftingEffects';
import { neutralCondition } from '../../../data/crafting/conditions';
import { getCraftingVariables, getValueForScore } from '../../../util/craftingUtils';
import {
  trueBifangFlameConsuming,
  trueBifangFlameV,
  trueBifangFlameVI,
} from './trueBifangFlame';
import type { CraftingBuff } from '../../../types/craftingBuff';
import type { CraftingRecipeStats, CraftingTechnique } from '../../../types/craftingTechnique';
import type { CraftingState, ProgressState } from '../../../types/craftingState';
import type { CraftingEntity } from '../../../types/entity';
import type { FlameItem } from '../../../types/item';
import { craftingStatistics, type CraftingStatsMap } from '../../../types/stat';

const flameBuff = (item: FlameItem) => item.buffs![0].buff;

/** Recipe completion target of 1000, so 1 True Blaze is 10 completion. */
const makeHarness = (item: FlameItem) => {
  const stats: CraftingStatsMap = {
    ...(Object.fromEntries(craftingStatistics.map((s) => [s, 0])) as CraftingStatsMap),
    maxpool: 1000,
    pool: 1000,
    maxtoxicity: 100,
    control: 100,
    intensity: 100,
  };
  const entity: CraftingEntity = {
    realm: 'coreFormation',
    image: '',
    stats,
    skillBonus: 0,
    craftSkill: 0,
    equipment: [],
    techniques: [],
    buffs: [],
    messages: [],
    animations: [],
  };
  const recipe: CraftingRecipeStats = {
    completion: 1000,
    perfection: 1000,
    stability: 100,
    conditionType: neutralCondition,
    harmonyType: 'forge',
  };
  const progress: ProgressState = {
    completion: 0,
    perfection: 0,
    stability: 100,
    stabilityPenalty: 0,
    condition: 'neutral',
    nextConditions: ['neutral'],
    harmony: 0,
    step: 0,
    effectTracking: {},
    actionTracking: {},
    pillTracking: {},
  };
  const state: CraftingState = {
    consumedPills: 0,
    craftingLog: [],
    player: entity,
    recipeStats: recipe,
    progressState: progress,
  };
  createBuff(flameBuff(item), 1, entity, entity.animations, state);
  return { entity, recipe, progress, state };
};

/** A fusion action that grants a flat amount of completion and nothing else. */
const fusion = (completion: number): CraftingTechnique => ({
  name: 'TestFusion',
  icon: '',
  poolCost: 0,
  stabilityCost: 0,
  successChance: 1,
  cooldown: 0,
  effects: [{ kind: 'completion', amount: { value: completion, stat: undefined } }],
  type: 'fusion',
  realm: 'coreFormation',
  currentCooldown: 0,
});

/** A fusion action that grants its completion across two separate effects. */
const splitFusion = (first: number, second: number): CraftingTechnique => ({
  ...fusion(first),
  effects: [
    { kind: 'completion', amount: { value: first, stat: undefined } },
    { kind: 'completion', amount: { value: second, stat: undefined } },
  ],
});

/** A buff that adds a flat 40 completion on every action. */
const completionBuff: CraftingBuff = {
  name: 'TestCompletionBuff',
  icon: '',
  canStack: false,
  stats: undefined,
  stacks: 1,
  effects: [{ kind: 'completion', amount: { value: 40, stat: undefined } }],
  displayLocation: 'none',
};

const live = (entity: CraftingEntity) => entity.buffs.find((b) => b.name.startsWith('True Bifang'));
const blaze = (entity: CraftingEntity) => live(entity)?.internalState?.blaze;

/**
 * The completion value sitting exactly at the start of threshold tier `n` on the
 * harness recipe, and what one whole tier costs there. Completion thresholds
 * inflate 1.3x per crossing, so tier 12 costs 23283 raw completion for the same
 * full tier the first threshold gives for 1000.
 */
const startOfTier = (n: number) => getValueForScore(n, 1000);
const tierCost = (n: number) => getValueForScore(n + 1, 1000) - getValueForScore(n, 1000);

/** Advances the step counter the way processTurn does at the end of a turn. */
const endTurn = (progress: ProgressState) => {
  progress.step++;
};

describe('True Bifang Flame (Consuming)', () => {
  it('stores one True Blaze per 1% of the recipe a single effect completes', () => {
    const { entity, recipe, progress, state } = makeHarness(trueBifangFlameConsuming);

    // 80 of a 1000 target is 8%.
    doExecuteTechnique(fusion(80), entity, recipe, progress, state);

    expect(blaze(entity)).toBe(8);
  });

  it('keeps the highest effect, not the most recent one', () => {
    const { entity, recipe, progress, state } = makeHarness(trueBifangFlameConsuming);

    doExecuteTechnique(fusion(80), entity, recipe, progress, state);
    endTurn(progress);
    doExecuteTechnique(fusion(30), entity, recipe, progress, state);

    // A weaker follow-up must not pull the record down.
    expect(blaze(entity)).toBe(8);
  });

  it('does not add up across actions', () => {
    const { entity, recipe, progress, state } = makeHarness(trueBifangFlameConsuming);

    doExecuteTechnique(fusion(40), entity, recipe, progress, state);
    endTurn(progress);
    doExecuteTechnique(fusion(40), entity, recipe, progress, state);

    // Two separate 4% effects are not one 8% effect.
    expect(blaze(entity)).toBe(4);
  });

  it('raises Qi Control by 3% per True Blaze', () => {
    const { entity, recipe, progress, state } = makeHarness(trueBifangFlameConsuming);

    doExecuteTechnique(fusion(80), entity, recipe, progress, state);
    expect(blaze(entity)).toBe(8);

    // 8 True Blaze on a base Control of 100 is +24%.
    const variables = getCraftingVariables(entity, recipe, progress);
    expect(variables.control).toBe(124);
  });

  it('pays no perfection, which is the V upgrade', () => {
    const { entity, recipe, progress, state } = makeHarness(trueBifangFlameConsuming);

    doExecuteTechnique(fusion(80), entity, recipe, progress, state);
    const before = progress.perfection;
    doExecuteBuff(live(entity)!, entity, recipe, progress, state, 'fusion');

    expect(progress.perfection).toBe(before);
  });
});

describe('True Bifang Flame (V)', () => {
  it('pays perfection on a fusion action, scaled by True Blaze', () => {
    const { entity, recipe, progress, state } = makeHarness(trueBifangFlameV);

    doExecuteTechnique(fusion(80), entity, recipe, progress, state);
    expect(blaze(entity)).toBe(8);

    const before = progress.perfection;
    doExecuteBuff(live(entity)!, entity, recipe, progress, state, 'fusion');

    expect(progress.perfection).toBeGreaterThan(before);
  });

  it('pays nothing on a non-fusion action, which is the VI upgrade', () => {
    const { entity, recipe, progress, state } = makeHarness(trueBifangFlameV);

    doExecuteTechnique(fusion(80), entity, recipe, progress, state);
    const before = progress.perfection;
    doExecuteBuff(live(entity)!, entity, recipe, progress, state, 'refine');

    expect(progress.perfection).toBe(before);
  });
});

describe('True Bifang Flame (VI)', () => {
  it('pays perfection on every action type', () => {
    for (const type of ['fusion', 'refine', 'support', 'stabilize'] as const) {
      const { entity, recipe, progress, state } = makeHarness(trueBifangFlameVI);

      doExecuteTechnique(fusion(80), entity, recipe, progress, state);
      const before = progress.perfection;
      doExecuteBuff(live(entity)!, entity, recipe, progress, state, type);

      expect(progress.perfection).toBeGreaterThan(before);
    }
  });

  it('pays once per action rather than twice on a fusion', () => {
    // The VI moves the payout to the any-action block, so it must NOT also keep
    // the V's onFusion block or a fusion would cash in twice.
    expect(flameBuff(trueBifangFlameVI).onFusion).toBeUndefined();
    expect(flameBuff(trueBifangFlameVI).effects).toHaveLength(1);
  });
});

describe('True Blaze prices completion at what the bar actually moved', () => {
  it('grades an effect against the threshold it filled, not the first one', () => {
    const { entity, recipe, progress, state } = makeHarness(trueBifangFlameConsuming);

    // Three thresholds already crossed, so the fourth wants 2197 completion for
    // a full tier. 80 of that is 3.6%, not 8%.
    expect(tierCost(3)).toBe(2197);
    progress.completion = startOfTier(3);

    doExecuteTechnique(fusion(80), entity, recipe, progress, state);

    expect(blaze(entity)).toBe(3);
  });

  it('does not bank twenty times the completion a deep craft earned', () => {
    const { entity, recipe, progress, state } = makeHarness(trueBifangFlameConsuming);

    // Twelve thresholds in, 1% of the tier costs 232.83 completion.
    expect(tierCost(12)).toBe(23283);
    progress.completion = startOfTier(12);

    // A tenth of that threshold is 10% of the recipe. Pricing it against the
    // first threshold instead scores it 232.
    doExecuteTechnique(fusion(2328), entity, recipe, progress, state);

    expect(blaze(entity)).toBe(9);
  });

  it('counts an effect spanning a threshold at what each side of it was worth', () => {
    const { entity, recipe, progress, state } = makeHarness(trueBifangFlameConsuming);

    // 90% into the first threshold. 1400 finishes it (10 points) and fills the
    // whole 1300 second threshold (100 points), so 110%, not 140%.
    progress.completion = 900;

    doExecuteTechnique(fusion(1400), entity, recipe, progress, state);

    expect(blaze(entity)).toBe(110);
  });

  it('scores each completion effect on its own, not the action total', () => {
    const { entity, recipe, progress, state } = makeHarness(trueBifangFlameConsuming);

    // Two 40s are two 4% effects. Summing them scores the action 8.
    doExecuteTechnique(splitFusion(40, 40), entity, recipe, progress, state);

    expect(blaze(entity)).toBe(4);
  });

  it("keeps a buff's completion out of the technique's score", () => {
    const { entity, recipe, progress, state } = makeHarness(trueBifangFlameConsuming);
    createBuff(completionBuff, 1, entity, entity.animations, state);

    // processTurn runs the per-action buff blocks before the step advances, so
    // its 40 completion lands in the same turn as the technique's 40.
    doExecuteTechnique(fusion(40), entity, recipe, progress, state);
    doExecuteBuff(
      entity.buffs.find((b) => b.name === completionBuff.name)!,
      entity,
      recipe,
      progress,
      state,
      'fusion',
    );

    expect(blaze(entity)).toBe(4);
  });
});
