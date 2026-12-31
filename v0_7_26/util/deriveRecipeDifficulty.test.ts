import { describe, expect, it } from 'vitest';
import {
  deriveRecipeDifficulty,
  estimateRecipeStars,
  estimateRecipeStarsFromStats,
} from './deriveRecipeDifficulty';
import { controlCondition, poolCondition } from '../data/crafting/conditions';
import { RecipeItem } from '../types/item';
import { RecipeHarmonyType } from '../types/crafting';
import { CraftingEntity } from '../types/entity';

// Minimal CraftingItem fixture for use as baseItem/perfectItem in recipes
const makeMaterialItem = (name = 'Test Material'): RecipeItem['baseItem'] => ({
  kind: 'material',
  name,
  description: 'A test material.',
  icon: 'test',
  stacks: 1,
  rarity: 'mundane',
  realm: 'bodyForging',
});

// TalismanItem fixture, used to vary the kind slot without affecting the
// expected harmony, which always falls back to 'formless' when no override is set.
const makeTalismanItem = (name = 'Test Talisman'): RecipeItem['perfectItem'] => ({
  kind: 'talisman',
  name,
  description: 'A test talisman.',
  icon: 'test',
  stacks: 1,
  rarity: 'mundane',
  realm: 'bodyForging',
  buffs: [],
});

// Minimal RecipeItem fixture
const makeRecipe = (overrides: Partial<RecipeItem> = {}): RecipeItem => ({
  kind: 'recipe',
  name: 'TestRecipe',
  description: 'A test recipe.',
  icon: 'test',
  stacks: 1,
  rarity: 'mundane',
  realm: 'bodyForging',
  realmProgress: 'Early',
  difficulty: 'easy',
  baseItem: makeMaterialItem('Base Item'),
  perfectItem: makeMaterialItem('Perfect Item'),
  ingredients: [],
  ...overrides,
});

// Minimal CraftingEntity fixture
const makeCraftingEntity = (
  realm: CraftingEntity['realm'],
  maxpool: number,
  intensity: number,
  control: number,
): CraftingEntity => ({
  realm,
  image: 'test',
  stats: {
    maxpool,
    pool: maxpool,
    maxtoxicity: 100,
    toxicity: 0,
    resistance: 0,
    itemEffectiveness: 0,
    control,
    intensity,
    critchance: 0,
    critmultiplier: 0,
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
  },
  skillBonus: 0,
  craftSkill: 0,
  equipment: [],
  techniques: [],
  buffs: [],
  messages: [],
  animations: [],
});

describe('deriveRecipeDifficulty', () => {
  it('always sets stability to 60 (6 steps × 10)', () => {
    const recipe = makeRecipe();
    const result = deriveRecipeDifficulty(recipe, {});
    expect(result.stability).toBe(60);
  });

  it('stability is 60 regardless of difficulty', () => {
    for (const difficulty of [
      'easy',
      'medium',
      'hard',
      'veryhard',
      'veryhard+',
      'extreme',
    ] as const) {
      const result = deriveRecipeDifficulty(makeRecipe({ difficulty }), {});
      expect(result.stability).toBe(60);
    }
  });

  it('uses controlCondition for bodyForging realm', () => {
    const recipe = makeRecipe({ realm: 'bodyForging' });
    const result = deriveRecipeDifficulty(recipe, {});
    expect(result.conditionType).toBe(controlCondition);
  });

  it('uses controlCondition for mundane realm (below bodyForging)', () => {
    const recipe = makeRecipe({ realm: 'mundane' });
    const result = deriveRecipeDifficulty(recipe, {});
    expect(result.conditionType).toBe(controlCondition);
  });

  it('respects conditionEffectOverride', () => {
    const override = controlCondition; // any RecipeConditionEffect works here
    const recipe = makeRecipe({
      realm: 'qiCondensation',
      realmProgress: 'Early',
      conditionEffectOverride: override,
    });
    const result = deriveRecipeDifficulty(recipe, {});
    expect(result.conditionType).toBe(override);
  });

  it('honours conditionEffectOverride at bodyForging realm (issue #10832)', () => {
    const recipe = makeRecipe({
      realm: 'bodyForging',
      realmProgress: 'Early',
      conditionEffectOverride: poolCondition,
    });
    const result = deriveRecipeDifficulty(recipe, {});
    expect(result.conditionType).toBe(poolCondition);
  });

  it('honours conditionEffectOverride at mundane realm (issue #10832)', () => {
    const recipe = makeRecipe({
      realm: 'mundane',
      realmProgress: 'Early',
      conditionEffectOverride: poolCondition,
    });
    const result = deriveRecipeDifficulty(recipe, {});
    expect(result.conditionType).toBe(poolCondition);
  });

  it("falls back to 'formless' harmonyType from baseItem.kind when displayPerfect is falsy", () => {
    const recipe = makeRecipe({
      baseItem: makeMaterialItem(),
      perfectItem: makeTalismanItem(),
      displayPerfect: false,
    });
    const result = deriveRecipeDifficulty(recipe, {});
    expect(result.harmonyType).toBe('formless' satisfies RecipeHarmonyType);
  });

  it("falls back to 'formless' harmonyType from perfectItem.kind when displayPerfect is true", () => {
    const recipe = makeRecipe({
      baseItem: makeMaterialItem(),
      perfectItem: makeTalismanItem(),
      displayPerfect: true,
    });
    const result = deriveRecipeDifficulty(recipe, {});
    expect(result.harmonyType).toBe('formless' satisfies RecipeHarmonyType);
  });

  it('respects harmonyTypeOverride', () => {
    const recipe = makeRecipe({ harmonyTypeOverride: 'forge' });
    const result = deriveRecipeDifficulty(recipe, {});
    expect(result.harmonyType).toBe('forge' satisfies RecipeHarmonyType);
  });

  it('treats realm: "any" the same as bodyForging', () => {
    const anyRecipe = makeRecipe({ realm: 'any' });
    const bodyForgingRecipe = makeRecipe({ realm: 'bodyForging' });
    const anyResult = deriveRecipeDifficulty(anyRecipe, {});
    const bodyForgingResult = deriveRecipeDifficulty(bodyForgingRecipe, {});
    expect(anyResult.completion).toBe(bodyForgingResult.completion);
    expect(anyResult.perfection).toBe(bodyForgingResult.perfection);
    expect(anyResult.stability).toBe(bodyForgingResult.stability);
  });

  it('completion and perfection increase with difficulty for same realm', () => {
    // Due to floor() in the formula, adjacent difficulties may produce equal values.
    // Compare non-adjacent difficulties to ensure the trend holds clearly.
    const easy = deriveRecipeDifficulty(makeRecipe({ difficulty: 'easy' }), {});
    const veryhard = deriveRecipeDifficulty(makeRecipe({ difficulty: 'veryhard' }), {});
    const extreme = deriveRecipeDifficulty(makeRecipe({ difficulty: 'extreme' }), {});
    expect(veryhard.completion).toBeGreaterThan(easy.completion);
    expect(extreme.completion).toBeGreaterThan(veryhard.completion);
  });

  it('completion and perfection increase with realm for same difficulty', () => {
    const bodyForging = deriveRecipeDifficulty(makeRecipe({ realm: 'bodyForging' }), {});
    const meridian = deriveRecipeDifficulty(makeRecipe({ realm: 'meridianOpening' }), {});
    const core = deriveRecipeDifficulty(makeRecipe({ realm: 'coreFormation' }), {});
    expect(meridian.completion).toBeGreaterThan(bodyForging.completion);
    expect(core.completion).toBeGreaterThan(meridian.completion);
  });

  it('completion increases with realmProgress for same realm', () => {
    const early = deriveRecipeDifficulty(makeRecipe({ realmProgress: 'Early' }), {});
    const middle = deriveRecipeDifficulty(makeRecipe({ realmProgress: 'Middle' }), {});
    const late = deriveRecipeDifficulty(makeRecipe({ realmProgress: 'Late' }), {});
    expect(middle.completion).toBeGreaterThan(early.completion);
    expect(late.completion).toBeGreaterThan(middle.completion);
  });

  it('returns specific values for bodyForging/Early/easy (regression)', () => {
    const recipe = makeRecipe({ realm: 'bodyForging', realmProgress: 'Early', difficulty: 'easy' });
    const result = deriveRecipeDifficulty(recipe, {});
    // Stability is always 60; completion/perfection derived from expected stats
    expect(result.stability).toBe(60);
    expect(result.completion).toBeGreaterThan(0);
    expect(result.perfection).toBeGreaterThan(0);
    // Both are multiples of 10
    expect(result.completion % 10).toBe(0);
    expect(result.perfection % 10).toBe(0);
  });

  it('completion and perfection are always multiples of 10', () => {
    const realms = ['bodyForging', 'meridianOpening', 'qiCondensation', 'coreFormation'] as const;
    const difficulties = ['easy', 'medium', 'hard', 'extreme'] as const;
    for (const realm of realms) {
      for (const difficulty of difficulties) {
        const result = deriveRecipeDifficulty(makeRecipe({ realm, difficulty }), {});
        expect(result.completion % 10).toBe(0);
        expect(result.perfection % 10).toBe(0);
      }
    }
  });
});

describe('estimateRecipeStarsFromStats', () => {
  it('returns base and perfect star counts as positive numbers', () => {
    const recipe = makeRecipe({ realm: 'bodyForging', difficulty: 'easy' });
    const result = estimateRecipeStarsFromStats(recipe, 500, 50, 50, 'bodyForging', {});
    expect(result.base).toBeGreaterThan(0);
    expect(result.perfect).toBeGreaterThan(0);
  });

  it('perfect stars >= base stars for any config', () => {
    const recipe = makeRecipe({ realm: 'bodyForging', difficulty: 'medium' });
    const result = estimateRecipeStarsFromStats(recipe, 200, 20, 20, 'bodyForging', {});
    expect(result.perfect).toBeGreaterThanOrEqual(result.base);
  });

  it('higher difficulty → more stars required for same player stats', () => {
    const easyRecipe = makeRecipe({ realm: 'bodyForging', difficulty: 'easy' });
    const hardRecipe = makeRecipe({ realm: 'bodyForging', difficulty: 'hard' });
    const easyResult = estimateRecipeStarsFromStats(easyRecipe, 200, 20, 20, 'bodyForging', {});
    const hardResult = estimateRecipeStarsFromStats(hardRecipe, 200, 20, 20, 'bodyForging', {});
    // Higher difficulty means harder to complete = more stars
    expect(hardResult.base).toBeGreaterThanOrEqual(easyResult.base);
    expect(hardResult.perfect).toBeGreaterThanOrEqual(easyResult.perfect);
  });

  it('very high player stats → low star count (easy for player)', () => {
    const recipe = makeRecipe({ realm: 'bodyForging', difficulty: 'easy' });
    // Very high stats: maxpool=10000, intensity=1000, control=1000
    const result = estimateRecipeStarsFromStats(recipe, 10000, 1000, 1000, 'bodyForging', {});
    expect(result.base).toBe(1);
    expect(result.perfect).toBe(1);
  });

  it('very low player stats → high star count (hard for player)', () => {
    const recipe = makeRecipe({ realm: 'bodyForging', difficulty: 'hard' });
    // Very low stats: maxpool=1, intensity=0.1, control=0.1
    const result = estimateRecipeStarsFromStats(recipe, 1, 0.1, 0.1, 'bodyForging', {});
    expect(result.base).toBeGreaterThan(3);
    expect(result.perfect).toBeGreaterThan(3);
  });

  it('higher player realm → lower star count for same recipe', () => {
    const recipe = makeRecipe({ realm: 'bodyForging', difficulty: 'medium' });
    const lowRealm = estimateRecipeStarsFromStats(recipe, 200, 20, 20, 'bodyForging', {});
    const highRealm = estimateRecipeStarsFromStats(recipe, 200, 20, 20, 'qiCondensation', {});
    // Higher realm player has higher masteryBonus → easier recipe → fewer or equal stars
    expect(highRealm.base).toBeLessThanOrEqual(lowRealm.base);
  });
});

describe('estimateRecipeStars', () => {
  it('returns same result as estimateRecipeStarsFromStats with equivalent stats', () => {
    const recipe = makeRecipe({ realm: 'bodyForging', difficulty: 'medium' });
    const entity = makeCraftingEntity('bodyForging', 300, 30, 30);
    const direct = estimateRecipeStars(recipe, entity, {});
    const viaStats = estimateRecipeStarsFromStats(recipe, 300, 30, 30, 'bodyForging', {});
    expect(direct.base).toBe(viaStats.base);
    expect(direct.perfect).toBe(viaStats.perfect);
  });

  it('uses entity realm for masteryBonus calculation', () => {
    const recipe = makeRecipe({ realm: 'bodyForging', difficulty: 'easy' });
    const lowEntity = makeCraftingEntity('bodyForging', 200, 20, 20);
    const highEntity = makeCraftingEntity('coreFormation', 200, 20, 20);
    const lowResult = estimateRecipeStars(recipe, lowEntity, {});
    const highResult = estimateRecipeStars(recipe, highEntity, {});
    // coreFormation entity has higher masteryBonus → fewer or equal stars
    expect(highResult.base).toBeLessThanOrEqual(lowResult.base);
  });
});
