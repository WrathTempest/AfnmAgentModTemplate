import { describe, it, expect } from 'vitest';
import { evaluateCondition, getMaxCompletion, getMaxPerfection } from './craftingUtils';
import type { CraftingTechniqueCondition, CraftingBuff } from '../types/craftingBuff';
import type { CraftingEntity } from '../types/entity';
import type { CraftingStatsMap } from '../types/stat';
import type { ProgressState, CraftingState } from '../types/craftingState';
import type { CraftingRecipeStats } from '../types/craftingTechnique';
import type { RecipeItem } from '../types/item';
import type { RecipeConditionEffect } from '../types/crafting';

// ─── Fixture helpers ───────────────────────────────────────────────────────

const makeCraftingStats = (partial: Partial<CraftingStatsMap> = {}): CraftingStatsMap => ({
  maxpool: 100,
  pool: 50,
  maxtoxicity: 100,
  toxicity: 0,
  resistance: 0,
  itemEffectiveness: 0,
  control: 10,
  intensity: 10,
  critchance: 0,
  critmultiplier: 100,
  overcrit: 0,
  overcritCapBonus: 0,
  pillsPerRound: 0,
  pillReplication: 0,
  production: 0,
  refinementCritChance: 0,
  cauldronBoost: 0,
  flameBoost: 0,
  extraFlameSlots: 0,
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
  ...partial,
});

const makeProgressState = (partial: Partial<ProgressState> = {}): ProgressState => ({
  completion: 5,
  perfection: 5,
  stability: 5,
  stabilityPenalty: 0,
  condition: 'neutral',
  nextConditions: [],
  harmony: 0,
  step: 0,
  effectTracking: {},
  actionTracking: {},
  pillTracking: {},
  ...partial,
});

const makeConditionEffect = (): RecipeConditionEffect => ({
  name: 'default',
  colour: '#fff',
  conditionEffects: {
    neutral: { tooltip: '', effects: [] },
    positive: { tooltip: '', effects: [] },
    negative: { tooltip: '', effects: [] },
    veryPositive: { tooltip: '', effects: [] },
    veryNegative: { tooltip: '', effects: [] },
  },
});

const makeRecipeStats = (partial: Partial<CraftingRecipeStats> = {}): CraftingRecipeStats => ({
  completion: 10,
  perfection: 10,
  stability: 10,
  conditionType: makeConditionEffect(),
  harmonyType: 'forge',
  ...partial,
});

const makeCraftingEntity = (partial: Partial<CraftingEntity> = {}): CraftingEntity => ({
  realm: 'bodyForging',
  image: '',
  stats: makeCraftingStats(),
  skillBonus: 0,
  craftSkill: 1,
  equipment: [],
  techniques: [],
  buffs: [],
  messages: [],
  animations: [],
  ...partial,
});

const makeMinimalItem = () =>
  ({
    kind: 'material' as const,
    name: 'Test Material',
    description: 'A test material',
    icon: 'test',
    stacks: 1,
    rarity: 'mundane' as const,
    realm: 'bodyForging' as const,
  }) as RecipeItem['baseItem'];

const makeRecipeItem = (partial: Partial<RecipeItem> = {}): RecipeItem => ({
  kind: 'recipe',
  name: 'Test Recipe',
  description: 'A test recipe',
  icon: 'test',
  stacks: 1,
  rarity: 'mundane',
  realm: 'bodyForging',
  baseItem: makeMinimalItem(),
  perfectItem: makeMinimalItem(),
  realmProgress: 'Early',
  difficulty: 'easy',
  ingredients: [],
  ...partial,
});

const makeMinimalBuff = (name: string): CraftingBuff => ({
  name,
  icon: 'test',
  canStack: true,
  stats: undefined,
  effects: [],
  stacks: 0,
  displayLocation: 'none',
});

// ─── evaluateCondition ─────────────────────────────────────────────────────

describe('evaluateCondition — buff kind (self)', () => {
  const entity = makeCraftingEntity();
  const variables: Record<string, number> = {};
  const progress = makeProgressState();
  const state: CraftingState = { consumedPills: 0, craftingLog: [] };

  const buffCondition = (
    mode: 'more' | 'less' | 'equal',
    count: number,
  ): CraftingTechniqueCondition => ({
    kind: 'buff',
    buff: 'self',
    count,
    mode,
  });

  it('mode "more": returns true when selfStacks >= count', () => {
    expect(evaluateCondition(buffCondition('more', 3), entity, variables, 3, progress, state)).toBe(
      true,
    );
    expect(evaluateCondition(buffCondition('more', 3), entity, variables, 5, progress, state)).toBe(
      true,
    );
  });

  it('mode "more": returns false when selfStacks < count', () => {
    expect(evaluateCondition(buffCondition('more', 3), entity, variables, 2, progress, state)).toBe(
      false,
    );
  });

  it('mode "less": returns true when selfStacks < count', () => {
    expect(evaluateCondition(buffCondition('less', 3), entity, variables, 2, progress, state)).toBe(
      true,
    );
  });

  it('mode "less": returns false when selfStacks >= count', () => {
    expect(evaluateCondition(buffCondition('less', 3), entity, variables, 3, progress, state)).toBe(
      false,
    );
  });

  it('mode "equal": returns true only when selfStacks === count', () => {
    expect(
      evaluateCondition(buffCondition('equal', 3), entity, variables, 3, progress, state),
    ).toBe(true);
    expect(
      evaluateCondition(buffCondition('equal', 3), entity, variables, 2, progress, state),
    ).toBe(false);
    expect(
      evaluateCondition(buffCondition('equal', 3), entity, variables, 4, progress, state),
    ).toBe(false);
  });
});

describe('evaluateCondition — buff kind (named buff)', () => {
  const entity = makeCraftingEntity();
  const progress = makeProgressState();
  const state: CraftingState = { consumedPills: 0, craftingLog: [] };
  const namedBuff = makeMinimalBuff('powerBuff');

  it('reads buff count from variables by buff name', () => {
    const variables = { powerBuff: 5 };
    const cond: CraftingTechniqueCondition = {
      kind: 'buff',
      buff: namedBuff,
      count: 3,
      mode: 'more',
    };
    expect(evaluateCondition(cond, entity, variables, 0, progress, state)).toBe(true);
  });

  it('defaults to 0 when buff name not in variables', () => {
    const variables: Record<string, number> = {};
    const cond: CraftingTechniqueCondition = {
      kind: 'buff',
      buff: namedBuff,
      count: 1,
      mode: 'more',
    };
    expect(evaluateCondition(cond, entity, variables, 0, progress, state)).toBe(false);
  });
});

describe('evaluateCondition — pool kind', () => {
  const entity = makeCraftingEntity();
  const progress = makeProgressState();
  const state: CraftingState = { consumedPills: 0, craftingLog: [] };
  // pool=50, maxpool=100 → 50%
  const variables = { pool: 50, maxpool: 100 };

  it('mode "more": true when pool% >= percentage', () => {
    const cond: CraftingTechniqueCondition = { kind: 'pool', percentage: 40, mode: 'more' };
    expect(evaluateCondition(cond, entity, variables, 0, progress, state)).toBe(true);
  });

  it('mode "more": true when pool% equals percentage exactly', () => {
    const cond: CraftingTechniqueCondition = { kind: 'pool', percentage: 50, mode: 'more' };
    expect(evaluateCondition(cond, entity, variables, 0, progress, state)).toBe(true);
  });

  it('mode "more": false when pool% < percentage', () => {
    const cond: CraftingTechniqueCondition = { kind: 'pool', percentage: 60, mode: 'more' };
    expect(evaluateCondition(cond, entity, variables, 0, progress, state)).toBe(false);
  });

  it('mode "less": true when pool% < percentage', () => {
    const cond: CraftingTechniqueCondition = { kind: 'pool', percentage: 60, mode: 'less' };
    expect(evaluateCondition(cond, entity, variables, 0, progress, state)).toBe(true);
  });

  it('mode "less": false when pool% >= percentage', () => {
    const cond: CraftingTechniqueCondition = { kind: 'pool', percentage: 50, mode: 'less' };
    expect(evaluateCondition(cond, entity, variables, 0, progress, state)).toBe(false);
  });
});

describe('evaluateCondition — perfection kind', () => {
  const entity = makeCraftingEntity();
  const variables: Record<string, number> = {};
  // perfection=5/10 → 50%
  const progress = makeProgressState({ perfection: 5 });
  const state: CraftingState = {
    consumedPills: 0,
    craftingLog: [],
    recipeStats: makeRecipeStats({ perfection: 10 }),
  };

  it('mode "more": true when perfection% >= percentage', () => {
    const cond: CraftingTechniqueCondition = { kind: 'perfection', percentage: 40, mode: 'more' };
    expect(evaluateCondition(cond, entity, variables, 0, progress, state)).toBe(true);
  });

  it('mode "more": false when perfection% < percentage', () => {
    const cond: CraftingTechniqueCondition = { kind: 'perfection', percentage: 60, mode: 'more' };
    expect(evaluateCondition(cond, entity, variables, 0, progress, state)).toBe(false);
  });

  it('mode "less": true when perfection% < percentage', () => {
    const cond: CraftingTechniqueCondition = { kind: 'perfection', percentage: 60, mode: 'less' };
    expect(evaluateCondition(cond, entity, variables, 0, progress, state)).toBe(true);
  });

  it('mode "less": false when perfection% >= percentage', () => {
    const cond: CraftingTechniqueCondition = { kind: 'perfection', percentage: 50, mode: 'less' };
    expect(evaluateCondition(cond, entity, variables, 0, progress, state)).toBe(false);
  });
});

describe('evaluateCondition — stability kind', () => {
  const entity = makeCraftingEntity();
  const variables: Record<string, number> = {};
  // stability=4/8 → 50%
  const progress = makeProgressState({ stability: 4 });
  const state: CraftingState = {
    consumedPills: 0,
    craftingLog: [],
    recipeStats: makeRecipeStats({ stability: 8 }),
  };

  it('mode "more": true when stability% >= percentage', () => {
    const cond: CraftingTechniqueCondition = { kind: 'stability', percentage: 40, mode: 'more' };
    expect(evaluateCondition(cond, entity, variables, 0, progress, state)).toBe(true);
  });

  it('mode "more": false when stability% < percentage', () => {
    const cond: CraftingTechniqueCondition = { kind: 'stability', percentage: 60, mode: 'more' };
    expect(evaluateCondition(cond, entity, variables, 0, progress, state)).toBe(false);
  });

  it('mode "less": true when stability% < percentage', () => {
    const cond: CraftingTechniqueCondition = { kind: 'stability', percentage: 60, mode: 'less' };
    expect(evaluateCondition(cond, entity, variables, 0, progress, state)).toBe(true);
  });
});

describe('evaluateCondition — completion kind', () => {
  const entity = makeCraftingEntity();
  const variables: Record<string, number> = {};
  // completion=6/10 → 60%
  const progress = makeProgressState({ completion: 6 });
  const state: CraftingState = {
    consumedPills: 0,
    craftingLog: [],
    recipeStats: makeRecipeStats({ completion: 10 }),
  };

  it('mode "more": true when completion% >= percentage', () => {
    const cond: CraftingTechniqueCondition = { kind: 'completion', percentage: 50, mode: 'more' };
    expect(evaluateCondition(cond, entity, variables, 0, progress, state)).toBe(true);
  });

  it('mode "more": false when completion% < percentage', () => {
    const cond: CraftingTechniqueCondition = { kind: 'completion', percentage: 70, mode: 'more' };
    expect(evaluateCondition(cond, entity, variables, 0, progress, state)).toBe(false);
  });

  it('mode "less": true when completion% < percentage', () => {
    const cond: CraftingTechniqueCondition = { kind: 'completion', percentage: 70, mode: 'less' };
    expect(evaluateCondition(cond, entity, variables, 0, progress, state)).toBe(true);
  });
});

describe('evaluateCondition — toxicity kind', () => {
  const variables: Record<string, number> = {};
  const progress = makeProgressState();
  // entity.stats.toxicity=30, player.stats.maxtoxicity=100 → 30%
  const entity = makeCraftingEntity({ stats: makeCraftingStats({ toxicity: 30 }) });
  const playerEntity = makeCraftingEntity({ stats: makeCraftingStats({ maxtoxicity: 100 }) });
  const state: CraftingState = {
    consumedPills: 0,
    craftingLog: [],
    player: playerEntity,
  };

  it('mode "more": true when toxicity% >= percentage', () => {
    const cond: CraftingTechniqueCondition = { kind: 'toxicity', percentage: 20, mode: 'more' };
    expect(evaluateCondition(cond, entity, variables, 0, progress, state)).toBe(true);
  });

  it('mode "more": false when toxicity% < percentage', () => {
    const cond: CraftingTechniqueCondition = { kind: 'toxicity', percentage: 50, mode: 'more' };
    expect(evaluateCondition(cond, entity, variables, 0, progress, state)).toBe(false);
  });

  it('mode "less": true when toxicity% < percentage', () => {
    const cond: CraftingTechniqueCondition = { kind: 'toxicity', percentage: 50, mode: 'less' };
    expect(evaluateCondition(cond, entity, variables, 0, progress, state)).toBe(true);
  });
});

describe('evaluateCondition — condition kind (expression)', () => {
  const entity = makeCraftingEntity();
  const progress = makeProgressState();
  const state: CraftingState = { consumedPills: 0, craftingLog: [] };

  it('evaluates expression against variables — true case', () => {
    const variables = { pool: 50 };
    const cond: CraftingTechniqueCondition = { kind: 'condition', condition: 'pool > 0' };
    expect(evaluateCondition(cond, entity, variables, 0, progress, state)).toBe(true);
  });

  it('evaluates expression against variables — false case', () => {
    const variables = { pool: 0 };
    const cond: CraftingTechniqueCondition = { kind: 'condition', condition: 'pool > 0' };
    expect(evaluateCondition(cond, entity, variables, 0, progress, state)).toBe(false);
  });

  it('injects selfStacks as "stacks" variable into expression', () => {
    const variables: Record<string, number> = {};
    const cond: CraftingTechniqueCondition = { kind: 'condition', condition: 'stacks > 1' };
    expect(evaluateCondition(cond, entity, variables, 2, progress, state)).toBe(true);
    expect(evaluateCondition(cond, entity, variables, 1, progress, state)).toBe(false);
  });

  it('returns false for empty expression (evalExpNoFloor returns 0)', () => {
    const variables: Record<string, number> = {};
    const cond: CraftingTechniqueCondition = { kind: 'condition', condition: '' };
    expect(evaluateCondition(cond, entity, variables, 0, progress, state)).toBe(false);
  });
});

describe('evaluateCondition — chance kind', () => {
  const entity = makeCraftingEntity();
  const variables: Record<string, number> = {};
  const progress = makeProgressState();
  const state: CraftingState = { consumedPills: 0, craftingLog: [] };

  it('percentage=0 always returns false', () => {
    const cond: CraftingTechniqueCondition = { kind: 'chance', percentage: 0 };
    // 0% chance: Math.random()*100 is always >= 0, so condition is always false
    for (let i = 0; i < 10; i++) {
      expect(evaluateCondition(cond, entity, variables, 0, progress, state)).toBe(false);
    }
  });

  it('percentage=100 always returns true', () => {
    const cond: CraftingTechniqueCondition = { kind: 'chance', percentage: 100 };
    // 100% chance: Math.random()*100 is always < 100, so condition is always true
    for (let i = 0; i < 10; i++) {
      expect(evaluateCondition(cond, entity, variables, 0, progress, state)).toBe(true);
    }
  });
});

// ─── getMaxCompletion / getMaxPerfection ────────────────────────────────────

// calculateMaxValueWithBonus uses exponential scaling factor 1.3:
//   step 0: value = base
//   step 1: value = floor(base * 1.3)
//   step 2: value = floor(prev * 1.3)  ...

describe('getMaxCompletion', () => {
  it('no canOvercraft, no sublimeItem: maxSteps=1 → flat equals base completion', () => {
    const recipe = makeRecipeItem({ realm: 'bodyForging', canOvercraft: false });
    const recipeStats = makeRecipeStats({ completion: 10 });
    const result = getMaxCompletion(recipe, recipeStats, 'bodyForging');
    // maxSteps=1: total = 10
    expect(result.flat).toBe(10);
    expect(result.percentage).toBe(100);
  });

  it('no canOvercraft, with sublimeItem: maxSteps=2', () => {
    const recipe = makeRecipeItem({
      realm: 'bodyForging',
      canOvercraft: false,
      sublimeItem: makeMinimalItem(),
    });
    const recipeStats = makeRecipeStats({ completion: 10 });
    const result = getMaxCompletion(recipe, recipeStats, 'bodyForging');
    // maxSteps=2: total = 10 + floor(10*1.3) = 10 + 13 = 23
    expect(result.flat).toBe(23);
    expect(result.percentage).toBe(200);
  });

  it('with canOvercraft, no sublimeItem, both realm=bodyForging (index=1): maxSteps=3', () => {
    const recipe = makeRecipeItem({ realm: 'bodyForging', canOvercraft: true });
    const recipeStats = makeRecipeStats({ completion: 10 });
    const result = getMaxCompletion(recipe, recipeStats, 'bodyForging');
    // maxSteps = 1 + 3 + 1 + (1-3) = 3
    // total = 10 + 13 + floor(13*1.3)=16 → 39
    expect(result.flat).toBe(39);
    expect(result.percentage).toBe(300);
  });

  it('with canOvercraft, player realm higher than recipe realm increases steps', () => {
    // recipe.realm='bodyForging'(1), realm='qiCondensation'(3)
    // maxSteps = 1 + 3 + 3 + (1-3) = 5
    const recipe = makeRecipeItem({ realm: 'bodyForging', canOvercraft: true });
    const recipeStats = makeRecipeStats({ completion: 10 });
    const result = getMaxCompletion(recipe, recipeStats, 'qiCondensation');
    // maxSteps=5: 10+13+16+20+26 = 85
    expect(result.flat).toBe(85);
    expect(result.percentage).toBe(500);
  });

  it('canOvercraft + sublimeItem adds extra step', () => {
    // recipe.realm='bodyForging'(1), realm='bodyForging'(1), sublimeItem → maxSteps = 2+3+1+(1-3)=4
    const recipe = makeRecipeItem({
      realm: 'bodyForging',
      canOvercraft: true,
      sublimeItem: makeMinimalItem(),
    });
    const recipeStats = makeRecipeStats({ completion: 10 });
    const result = getMaxCompletion(recipe, recipeStats, 'bodyForging');
    // total = 10+13+16+20 = 59
    expect(result.flat).toBe(59);
    expect(result.percentage).toBe(400);
  });
});

describe('getMaxPerfection', () => {
  it('no canOvercraft, no sublimeItem: flat equals base perfection, percentage=100', () => {
    const recipe = makeRecipeItem({ realm: 'bodyForging', canOvercraft: false });
    const recipeStats = makeRecipeStats({ perfection: 8 });
    const result = getMaxPerfection(recipe, recipeStats, 'bodyForging');
    expect(result.flat).toBe(8);
    expect(result.percentage).toBe(100);
  });

  it('no canOvercraft, with sublimeItem: maxSteps=2, total = base + floor(base*1.3)', () => {
    const recipe = makeRecipeItem({
      realm: 'bodyForging',
      canOvercraft: false,
      sublimeItem: makeMinimalItem(),
    });
    const recipeStats = makeRecipeStats({ perfection: 8 });
    const result = getMaxPerfection(recipe, recipeStats, 'bodyForging');
    // total = 8 + floor(8*1.3) = 8 + 10 = 18
    expect(result.flat).toBe(18);
    expect(result.percentage).toBe(200);
  });

  it('with canOvercraft, both realm=meridianOpening (index=2): maxSteps=5', () => {
    // maxSteps = 1 + 3 + 2 + (2-3) = 5
    const recipe = makeRecipeItem({ realm: 'meridianOpening', canOvercraft: true });
    const recipeStats = makeRecipeStats({ perfection: 10 });
    const result = getMaxPerfection(recipe, recipeStats, 'meridianOpening');
    // total = 10+13+16+20+26 = 85
    expect(result.flat).toBe(85);
    expect(result.percentage).toBe(500);
  });
});
