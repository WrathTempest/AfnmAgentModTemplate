import { describe, it, expect } from 'vitest';
import { getActualStat } from './craftingUtils';
import type { CraftingBuff } from '../types/craftingBuff';
import type { CraftingEntity } from '../types/entity';
import type { CraftingStatsMap } from '../types/stat';
import type { ProgressState } from '../types/craftingState';
import type { CraftingRecipeStats } from '../types/craftingTechnique';
import type { CraftingCondition, RecipeConditionEffect } from '../types/crafting';

// Fixture helpers (mirrors craftingUtils.getActualStat.test.ts)

const makeCraftingStats = (partial: Partial<CraftingStatsMap> = {}): CraftingStatsMap => ({
  maxpool: 100,
  pool: 50,
  maxtoxicity: 100,
  toxicity: 0,
  resistance: 0,
  itemEffectiveness: 0,
  control: 10,
  intensity: 8,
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
  perfection: 3,
  stability: 4,
  stabilityPenalty: 1,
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

const makeBuff = (overrides: Partial<CraftingBuff> = {}): CraftingBuff => ({
  name: 'testBuff',
  icon: '',
  canStack: true,
  stats: undefined,
  effects: [],
  stacks: 1,
  displayLocation: 'none',
  ...overrides,
});

const neutralCondition = makeConditionEffect();

// Fourth Peak buff: control scales with completionPercentage

describe('Golden Path: Fourth Peak control scales with completionPercentage', () => {
  // Mirrors the buff defined in ninePeaksActions.ts (fourthPeak).
  const fourthPeakBuff = makeBuff({
    name: 'Golden Path: Fourth Peak',
    canStack: false,
    stats: {
      control: {
        value: 0.15,
        stat: 'control',
        eqn: 'floor(completionPercentage / 100)',
      },
    },
    stacks: 1,
    displayLocation: 'none',
  });

  it('grants control bonus once the recipe is at least 100 percent completed', () => {
    // recipe.completion = 10. getBonusAndChance(23, 10):
    //   guaranteed=1 (value 23-10=13, target 13), then 13>=13 guaranteed=2, remaining 0.
    //   completionPercentage = floor((2 + 0) * 100) = 200.
    // The buff scaling has stat:'control', so it multiplies by variables.control.
    // Set base control to 1 so the stat multiplier is 1 and the eqn is isolated.
    const progress = makeProgressState({ completion: 23 });
    const recipe = makeRecipeStats({ completion: 10 });
    const entity = makeCraftingEntity({
      stats: makeCraftingStats({ control: 1 }),
      buffs: [fourthPeakBuff],
    });

    const result = getActualStat('control', entity, 'neutral', neutralCondition, progress, recipe);

    // base control 1 + buff(0.15 * control(1) * floor(200/100)=2) = 1 + 0.3 = 1.3
    expect(result).toBeCloseTo(1.3, 5);
  });

  it('grants zero buff bonus when recipe is below 100 percent completed', () => {
    const progress = makeProgressState({ completion: 0 });
    const recipe = makeRecipeStats({ completion: 10 });
    const entity = makeCraftingEntity({
      stats: makeCraftingStats({ control: 1 }),
      buffs: [fourthPeakBuff],
    });

    const result = getActualStat('control', entity, 'neutral', neutralCondition, progress, recipe);
    // 0 percent completed gives floor(0/100)=0, so no bonus, just base 1
    expect(result).toBeCloseTo(1, 5);
  });
});
