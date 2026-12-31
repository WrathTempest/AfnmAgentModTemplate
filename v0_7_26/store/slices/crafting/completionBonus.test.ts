import { getThresholdCraftingBuff } from '../../../util/getThresholdBuffs';
/**
 * The built-in overcompletion reward (`Completion Bonus`) runs end to end here:
 * `processTurn` builds the buff, `getActualStat` resolves it, `changePerfection`
 * consumes it.
 */

import { describe, it, expect } from 'vitest';
import { processTurn, COMPLETION_BONUS_BUFF_NAME } from './turnHandling';
import { changePerfection, changeStability } from './craftingEffects';
import {
  getActualStat,
  getCraftingVariables,
  getPerfectionMilestone,
  getValueForScore,
  shouldAutoCompleteCraft,
} from '../../../util/craftingUtils';
import { craftingStatistics, type CraftingStatsMap } from '../../../types/stat';
import type { CraftingEntity } from '../../../types/entity';
import type { CraftingRecipeStats, CraftingTechnique } from '../../../types/craftingTechnique';
import type {
  CraftingEffectTracking,
  CraftingState,
  ProgressState,
} from '../../../types/craftingState';
import type { RecipeConditionEffect } from '../../../types/crafting';
import type { RecipeItem } from '../../../types/item';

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
  harmonyType: 'forge',
});

const makeStats = (): CraftingStatsMap => ({
  ...(Object.fromEntries(craftingStatistics.map((s) => [s, 0])) as CraftingStatsMap),
  maxpool: 200,
  pool: 200,
  maxtoxicity: 100,
  control: 100,
  intensity: 100,
  critmultiplier: 100,
  qiCostReduction: 0,
  qiCostPenalty: 0,
  stabilityCostReduction: 0,
  stabilityCostPenalty: 0,
});

const makeEntity = (): CraftingEntity => ({
  realm: 'coreFormation',
  image: 'player.png',
  stats: makeStats(),
  skillBonus: 0,
  craftSkill: 0,
  equipment: [],
  techniques: [],
  buffs: [],
  messages: [],
  animations: [],
});

const makeProgress = (completion: number): ProgressState => ({
  completion,
  perfection: 0,
  stability: 100,
  stabilityPenalty: 0,
  condition: 'neutral',
  nextConditions: ['neutral', 'neutral', 'neutral'],
  harmony: 0,
  step: 0,
  effectTracking: {},
  actionTracking: {},
  pillTracking: {},
});

const makeEffectTracking = (): CraftingEffectTracking => ({
  icon: '',
  background: '',
  completion: 0,
  perfection: 0,
  poolSpend: 0,
  poolRestore: 0,
  stabilitySpend: 0,
  stabilityRestore: 0,
});

const makeTechnique = (): CraftingTechnique => ({
  name: 'Test Action',
  icon: '',
  poolCost: 0,
  stabilityCost: 0,
  successChance: 1,
  cooldown: 0,
  effects: [],
  currentCooldown: 0,
  type: 'fusion',
  realm: 'coreFormation',
});

const makeMinimalItem = () =>
  ({
    kind: 'material' as const,
    name: 'Test Material',
    description: 'A test material',
    icon: 'test',
    stacks: 1,
    rarity: 'mundane' as const,
    realm: 'coreFormation' as const,
  }) as RecipeItem['baseItem'];

const makeRecipeItem = (): RecipeItem => ({
  kind: 'recipe',
  name: 'Test Recipe',
  description: 'A test recipe',
  icon: 'test',
  stacks: 1,
  rarity: 'mundane',
  realm: 'coreFormation',
  baseItem: makeMinimalItem(),
  perfectItem: makeMinimalItem(),
  realmProgress: 'Late',
  difficulty: 'easy',
  canOvercraft: true,
  ingredients: [],
});

const setup = (completion: number) => {
  const entity = makeEntity();
  const recipe = makeRecipeStats();
  const progress = makeProgress(completion);
  const state: CraftingState = {
    consumedPills: 0,
    craftingLog: [],
    recipe: makeRecipeItem(),
    player: entity,
    recipeStats: recipe,
    progressState: progress,
  };
  processTurn(entity, progress, state, recipe, makeTechnique(), new Set());
  return { entity, recipe, progress, state };
};

const statAfterTurn = (completion: number, stat: 'perfectionBoost' | 'control'): number => {
  const { entity, recipe, progress } = setup(completion);
  return getActualStat(stat, entity, 'neutral', recipe.conditionType, progress, recipe);
};

it('lets a Core Formation tournament craft continue at ten stars until stability runs out', () => {
  const { state, progress, recipe, entity } = setup(0);
  const contest = { ...makeRecipeItem(), sublimeItem: makeMinimalItem(), tournamentPill: 'control' as const };
  state.recipe = contest;
  progress.completion = getValueForScore(10, recipe.completion);
  const tenStars = getValueForScore(12, recipe.perfection);
  progress.perfection = tenStars;
  processTurn(entity, progress, state, recipe, makeTechnique(), new Set());
  expect(getPerfectionMilestone(contest, recipe, entity.realm).percentage).toBe(1000);
  expect(progress.perfection).toBe(tenStars);
  expect(shouldAutoCompleteCraft(progress, contest, recipe, entity.realm)).toBe(false);
  expect(shouldAutoCompleteCraft({ ...progress, stability: 0 }, contest, recipe, entity.realm)).toBe(true);
});

describe('Completion Bonus grants perfection boost', () => {
  it('stacks once per full completion threshold past the first', () => {
    const { entity } = setup(1000);

    expect(entity.buffs.find((b) => b.name === COMPLETION_BONUS_BUFF_NAME)?.stacks).toBe(4);
  });

  it('resolves to 10% perfection boost per stack', () => {
    expect(statAfterTurn(1000, 'perfectionBoost')).toBe(40);
  });

  it('leaves Qi Control untouched', () => {
    expect(statAfterTurn(1000, 'control')).toBe(100);
  });

  it('grants nothing below the first full threshold', () => {
    const { entity } = setup(50);

    expect(entity.buffs.find((b) => b.name === COMPLETION_BONUS_BUFF_NAME)).toBeUndefined();
    expect(statAfterTurn(50, 'perfectionBoost')).toBe(0);
  });

  it('multiplies a real perfection gain', () => {
    const { entity, recipe, progress, state } = setup(300);
    const variables = getCraftingVariables(entity, recipe, progress);

    changePerfection(
      50,
      variables,
      entity,
      progress,
      entity.animations,
      makeEffectTracking(),
      recipe,
      state,
    );

    // One stack at 300 completion, so 50 x 1.1.
    expect(progress.perfection).toBe(55);
  });
});

describe('Flesh turn-boundary protection', () => {
  it('spends Sheltering charges on the normal per-action maximum stability loss', () => {
    const { entity, recipe, progress, state } = setup(0);
    entity.buffs.push(getThresholdCraftingBuff('flesh', 'major', 0, 'Worldfortress Flesh').buff);
    progress.stabilityPenalty = 0;
    for (let i = 0; i < 2; i++) {
      processTurn(entity, progress, state, recipe, makeTechnique(), new Set());
      expect(progress.stabilityPenalty).toBe(0);
    }
    processTurn(entity, progress, state, recipe, makeTechnique(), new Set());
    expect(progress.stabilityPenalty).toBe(1);
  });

  it('caps triggered restoration at the remaining stability ceiling when the turn finishes', () => {
    const { entity, recipe, progress, state } = setup(0);
    entity.buffs.push(getThresholdCraftingBuff('flesh', 'major', 0, 'Eternal Flesh').buff);
    progress.stability = 10;
    progress.stabilityPenalty = 90;
    changeStability(
      -10,
      getCraftingVariables(entity, recipe, progress),
      entity,
      progress,
      [],
      makeEffectTracking(),
      recipe,
      state,
    );
    expect(progress.stability).toBe(30);
    processTurn(entity, progress, state, recipe, makeTechnique(), new Set());
    expect(progress.stability).toBe(9);
  });
});
