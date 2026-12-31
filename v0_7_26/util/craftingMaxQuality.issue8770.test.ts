/**
 * Regression test for issue #8770: "purifying flame changes".
 *
 * Issue requested two new crafting effects on top of the existing pipeline:
 *   - `bonusMaximumQuality` lifts the perfection / completion cap by one
 *     threshold step per point (mirrored in `getMaxCompletion` /
 *     `getMaxPerfection` via the new `maxStepsBoost` parameter).
 *   - `bonusQuality` awards hidden potential stars on the finished item only
 *     when the craft reaches the maximum possible perfection tier.
 *
 * Both were previously expressed through `bonusHiddenPotential`, which paid
 * unconditionally on perfect / sublime finishes; this test pins the new
 * behaviour so a future refactor cannot silently undo the gating / bonus
 * wiring.
 */

import { describe, expect, it } from 'vitest';
import {
  calcPerfectionStacks,
  getBonusAndChance,
  getMaxSublimeSteps,
  getMaxCompletion,
  getMaxPerfection,
  getMaxStepsBoost,
  getBonusQuality,
  computeCraftCompletionBonuses,
} from './craftingUtils';
import type { CraftingBuff } from '../types/craftingBuff';
import type { CraftingEntity } from '../types/entity';
import type { CraftingStatsMap } from '../types/stat';
import type { CraftingRecipeStats } from '../types/craftingTechnique';
import type { RecipeItem } from '../types/item';
import type { RecipeConditionEffect } from '../types/crafting';
import { lingxi4Recipe } from '../data/items/recipes/misc/lingxiRecipes';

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
  perfectionEffectOverride: 'quality',
  ...partial,
});

const baseBuff = (overrides: Partial<CraftingBuff> = {}): CraftingBuff => ({
  name: 'Test Buff',
  icon: 'test',
  canStack: false,
  stats: undefined,
  effects: [],
  stacks: 1,
  displayLocation: 'none',
  ...overrides,
});

describe('bonusMaximumQuality -> getMaxStepsBoost (#8770)', () => {
  it('returns 0 when no buff carries the field', () => {
    const entity = makeCraftingEntity({
      buffs: [baseBuff(), baseBuff({ name: 'Other Buff' })],
    });
    expect(getMaxStepsBoost(entity)).toBe(0);
  });

  it("sums each held buff's evaluated bonusMaximumQuality", () => {
    // Buff A contributes a flat 1, buff B contributes a flat 2 → total 3.
    const entity = makeCraftingEntity({
      buffs: [
        baseBuff({
          name: 'Cap Lift A',
          bonusMaximumQuality: { value: 1, stat: undefined },
        }),
        baseBuff({
          name: 'Cap Lift B',
          bonusMaximumQuality: { value: 2, stat: undefined },
        }),
        baseBuff({ name: 'No Effect' }),
      ],
    });
    expect(getMaxStepsBoost(entity)).toBe(3);
  });
});

describe('bonusQuality -> getBonusQuality (#8770)', () => {
  it('returns 0 when no buff carries the field', () => {
    const entity = makeCraftingEntity({ buffs: [baseBuff()] });
    expect(getBonusQuality(entity)).toBe(0);
  });

  it("sums each held buff's evaluated bonusQuality", () => {
    const entity = makeCraftingEntity({
      buffs: [
        baseBuff({
          name: 'Bonus Quality A',
          bonusQuality: { value: 1, stat: undefined },
        }),
        baseBuff({
          name: 'Bonus Quality B',
          bonusQuality: { value: 4, stat: undefined },
        }),
      ],
    });
    expect(getBonusQuality(entity)).toBe(5);
  });
});

describe('getMaxCompletion / getMaxPerfection with maxStepsBoost (#8770)', () => {
  it("boost=0 returns the recipe's natural cap", () => {
    // recipeStats.completion=10, no canOvercraft, no sublimeItem → maxSteps=1
    // → flat 10, percentage 100.
    const recipe = makeRecipeItem({ realm: 'bodyForging', canOvercraft: false });
    const recipeStats = makeRecipeStats({ completion: 10, perfection: 10 });

    const baseCompletion = getMaxCompletion(recipe, recipeStats, 'bodyForging');
    const basePerfection = getMaxPerfection(recipe, recipeStats, 'bodyForging');

    expect(baseCompletion.flat).toBe(10);
    expect(baseCompletion.percentage).toBe(100);
    expect(basePerfection.flat).toBe(10);
    expect(basePerfection.percentage).toBe(100);

    // Sanity: pinning the unchanged behaviour so a future refactor cannot
    // silently flip the cap reading path the craft-complete detector relies
    // on. See issue #8042 / src/screens/crafting/CraftingScreen.tsx.
    expect(baseCompletion.flat).toBe(getMaxCompletion(recipe, recipeStats, 'bodyForging', 0).flat);
  });

  it('boost=1 stretches the cap by exactly one 1.3x step', () => {
    // recipeStats.completion=10, maxSteps=1 → one step. Adding +1 step gives
    // a second step worth floor(10 * 1.3) = 13 more, for 23 total flat and
    // 200% percentage. The boost must affect both bars identically.
    const recipe = makeRecipeItem({ realm: 'bodyForging', canOvercraft: false });
    const recipeStats = makeRecipeStats({ completion: 10, perfection: 10 });

    const boostedCompletion = getMaxCompletion(recipe, recipeStats, 'bodyForging', 1);
    const boostedPerfection = getMaxPerfection(recipe, recipeStats, 'bodyForging', 1);

    expect(boostedCompletion.flat).toBe(23);
    expect(boostedCompletion.percentage).toBe(200);
    expect(boostedPerfection.flat).toBe(23);
    expect(boostedPerfection.percentage).toBe(200);
  });

  it('boost composes additively with the natural canOvercraft step count', () => {
    // realm=bodyForging, canOvercraft, no sublimeItem → natural maxSteps = 3.
    // recipeStats.completion=10 → 10 + 13 + 16 = 39. With boost=2 the cap
    // climbs to 5 steps: 10 + 13 + 16 + 20 + 26 = 85, 500% percentage.
    const recipe = makeRecipeItem({ realm: 'bodyForging', canOvercraft: true });
    const recipeStats = makeRecipeStats({ completion: 10 });

    expect(getMaxCompletion(recipe, recipeStats, 'bodyForging').flat).toBe(39);
    expect(getMaxCompletion(recipe, recipeStats, 'bodyForging').flat).toBe(
      getMaxCompletion(recipe, recipeStats, 'bodyForging', 0).flat,
    );

    expect(getMaxCompletion(recipe, recipeStats, 'bodyForging', 2).flat).toBe(85);
    expect(getMaxCompletion(recipe, recipeStats, 'bodyForging', 2).percentage).toBe(500);
  });

  it('negative boost floors to one step so the cap stays reachable', () => {
    // canOvercraft=false, sublimeItem undefined, boost=-5 must floor at 1.
    const recipe = makeRecipeItem({ realm: 'bodyForging', canOvercraft: false });
    const recipeStats = makeRecipeStats({ completion: 10 });

    const result = getMaxCompletion(recipe, recipeStats, 'bodyForging', -5);
    expect(result.flat).toBe(10);
    expect(result.percentage).toBe(100);
  });

  it('uses the lifted cap but no finishing star for quantity rewards (#16111)', async () => {
    const { purityBuffMap } = await import('../data/items/flames/purityFlame');
    const entity = makeCraftingEntity({ buffs: [purityBuffMap.lifeFlourishing] });
    const item = { ...makeMinimalItem(), stacks: 5 };
    const recipe = makeRecipeItem({
      canOvercraft: true,
      perfectItem: item,
      sublimeItem: item,
      perfectionEffectOverride: 'stacks',
    });
    const stats = makeRecipeStats({ completion: 10, perfection: 10 });
    const boost = getMaxStepsBoost(entity);
    const cap = getMaxPerfection(recipe, stats, 'bodyForging', boost);
    expect(getMaxCompletion(recipe, stats, 'bodyForging', boost)).toEqual(cap);
    expect(cap.percentage).toBe(600);
    const steps = getMaxSublimeSteps(recipe, 'bodyForging', boost);
    expect(steps).toBe(getBonusAndChance(cap.flat, stats.perfection).guaranteed);
    expect(calcPerfectionStacks(item.stacks, steps, 2)).toBe(9);
  });

  it('does not lift caps for the fixed zero-star Lingxi Pill recipe', () => {
    const recipeStats = makeRecipeStats({ completion: 10, perfection: 10 });

    expect(getMaxCompletion(lingxi4Recipe, recipeStats, 'pillarCreation', 2).percentage).toBe(200);
    expect(getMaxPerfection(lingxi4Recipe, recipeStats, 'pillarCreation', 2).percentage).toBe(200);
  });

  it('still lifts caps for a recipe with an explicit quality mark', () => {
    const recipe = makeRecipeItem({
      perfectionEffectOverride: 'none',
      customThreshold: { name: 'Quality', threshold: 1 },
    });
    const recipeStats = makeRecipeStats({ completion: 10, perfection: 10 });

    expect(getMaxCompletion(recipe, recipeStats, 'bodyForging', 1).percentage).toBe(200);
    expect(getMaxPerfection(recipe, recipeStats, 'bodyForging', 1).percentage).toBe(200);
  });
});

describe('Purity flame surfaces new effects through buffs (#8770)', () => {
  it('the base flame grants +1 maximum quality but no bonus quality', async () => {
    const { purityBuffMap } = await import('../data/items/flames/purityFlame');
    const buff = purityBuffMap.coreFormation;
    expect(buff.bonusMaximumQuality?.value).toBe(1);
    expect(buff.bonusQuality).toBeUndefined();
  });

  it('the upgraded pillar-creation flame lifts the cap by an extra step without granting bonus quality', async () => {
    const { purityBuffMap } = await import('../data/items/flames/purityFlame');
    const buff = purityBuffMap.pillarCreation;
    expect(buff.bonusMaximumQuality?.value).toBe(2);
    expect(buff.bonusQuality).toBeUndefined();
  });

  it('the life-flourishing flame grants +2 maximum quality and +1 bonus quality', async () => {
    const { purityBuffMap } = await import('../data/items/flames/purityFlame');
    const buff = purityBuffMap.lifeFlourishing;
    expect(buff.bonusMaximumQuality?.value).toBe(2);
    expect(buff.bonusQuality?.value).toBe(1);
  });
});
describe('bonusQuality routes to quality, not hiddenPotential (#9183)', () => {
  it('lands +1 quality and +0 potential when Purity (VI) holds and max perfection is reached', async () => {
    const { purityBuffMap } = await import('../data/items/flames/purityFlame');
    const entity = makeCraftingEntity({
      buffs: [purityBuffMap.lifeFlourishing],
    });

    const result = computeCraftCompletionBonuses(entity, true);
    expect(result.quality).toBe(1);
    expect(result.hiddenPotential).toBeUndefined();
  });

  it('lands +0 quality and +0 potential when Purity (VI) holds but max perfection is not reached', async () => {
    const { purityBuffMap } = await import('../data/items/flames/purityFlame');
    const entity = makeCraftingEntity({
      buffs: [purityBuffMap.lifeFlourishing],
    });

    const result = computeCraftCompletionBonuses(entity, false);
    expect(result.quality).toBe(0);
    expect(result.hiddenPotential).toBeUndefined();
  });

  it('routes a bonusHiddenPotential buff into hiddenPotential independently', () => {
    const entity = makeCraftingEntity({
      buffs: [
        baseBuff({
          name: 'Hidden Potential Buff',
          bonusHiddenPotential: { value: 2, stat: undefined },
        }),
      ],
    });

    const result = computeCraftCompletionBonuses(entity, true);
    expect(result.quality).toBe(0);
    expect(result.hiddenPotential).toBe(2);
  });

  it('combines bonusQuality with bonusHiddenPotential into the right buckets', () => {
    const entity = makeCraftingEntity({
      buffs: [
        baseBuff({
          name: 'Quality Buff',
          bonusQuality: { value: 3, stat: undefined },
        }),
        baseBuff({
          name: 'Hidden Potential Buff',
          bonusHiddenPotential: { value: 2, stat: undefined },
        }),
      ],
    });

    const result = computeCraftCompletionBonuses(entity, true);
    expect(result.quality).toBe(3);
    expect(result.hiddenPotential).toBe(2);
  });
});
