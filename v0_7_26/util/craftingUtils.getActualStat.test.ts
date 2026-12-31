import { describe, it, expect } from 'vitest';
import { getActualStat, getVariablesFromCraftingEntity } from './craftingUtils';
import { nineFatesFlameIV } from '../data/items/flames/nineFatesFlame';
import type { CraftingBuff } from '../types/craftingBuff';
import type { CraftingEntity } from '../types/entity';
import type { CraftingStatsMap } from '../types/stat';
import type { ProgressState } from '../types/craftingState';
import type { CraftingRecipeStats } from '../types/craftingTechnique';
import type { CraftingCondition, RecipeConditionEffect } from '../types/crafting';
import type { CraftingConditionEffect } from '../types/craftingTechnique';

// ─── Fixture helpers ────────────────────────────────────────────────────────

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

const makeConditionEffect = (
  condition: CraftingCondition = 'neutral',
  effects: CraftingConditionEffect[] = [],
): RecipeConditionEffect => ({
  name: 'default',
  colour: '#fff',
  conditionEffects: {
    neutral: { tooltip: '', effects: condition === 'neutral' ? effects : [] },
    positive: { tooltip: '', effects: condition === 'positive' ? effects : [] },
    negative: { tooltip: '', effects: condition === 'negative' ? effects : [] },
    veryPositive: { tooltip: '', effects: condition === 'veryPositive' ? effects : [] },
    veryNegative: { tooltip: '', effects: condition === 'veryNegative' ? effects : [] },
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

// ─── getActualStat ──────────────────────────────────────────────────────────

describe('getActualStat — base stat, no buffs', () => {
  const entity = makeCraftingEntity({ stats: makeCraftingStats({ control: 15 }) });
  const progress = makeProgressState();
  const recipe = makeRecipeStats();

  it('returns entity.stats[stat] when no buffs and no condition effects', () => {
    const result = getActualStat('control', entity, 'neutral', neutralCondition, progress, recipe);
    expect(result).toBe(15);
  });

  it('returns maxpool from entity stats', () => {
    const result = getActualStat('maxpool', entity, 'neutral', neutralCondition, progress, recipe);
    expect(result).toBe(100);
  });

  it('returns toxicity from entity stats', () => {
    const e = makeCraftingEntity({ stats: makeCraftingStats({ toxicity: 25 }) });
    const result = getActualStat('toxicity', e, 'neutral', neutralCondition, progress, recipe);
    expect(result).toBe(25);
  });
});

describe('getActualStat — buff stat scaling (additive)', () => {
  const progress = makeProgressState();
  const recipe = makeRecipeStats();

  it('adds flat buff scaling to stat', () => {
    const buff = makeBuff({
      stats: { control: { value: 5, stat: undefined } },
      stacks: 1,
    });
    const entity = makeCraftingEntity({
      stats: makeCraftingStats({ control: 10 }),
      buffs: [buff],
    });
    const result = getActualStat('control', entity, 'neutral', neutralCondition, progress, recipe);
    expect(result).toBe(15);
  });

  it('ignores buff stats that target a different stat', () => {
    const buff = makeBuff({
      stats: { intensity: { value: 5, stat: undefined } },
      stacks: 1,
    });
    const entity = makeCraftingEntity({
      stats: makeCraftingStats({ control: 10 }),
      buffs: [buff],
    });
    const result = getActualStat('control', entity, 'neutral', neutralCondition, progress, recipe);
    expect(result).toBe(10);
  });

  it('accumulates multiple buffs targeting the same stat', () => {
    const buff1 = makeBuff({ name: 'buff1', stats: { control: { value: 3, stat: undefined } } });
    const buff2 = makeBuff({ name: 'buff2', stats: { control: { value: 7, stat: undefined } } });
    const entity = makeCraftingEntity({
      stats: makeCraftingStats({ control: 10 }),
      buffs: [buff1, buff2],
    });
    const result = getActualStat('control', entity, 'neutral', neutralCondition, progress, recipe);
    expect(result).toBe(20);
  });

  it('uses buff.stacks as scaling variable when stat uses "stacks" stat', () => {
    const buff = makeBuff({
      stats: { control: { value: 2, stat: undefined, scaling: 'stacks' } },
      stacks: 4,
    });
    const entity = makeCraftingEntity({
      stats: makeCraftingStats({ control: 0 }),
      buffs: [buff],
    });
    const result = getActualStat('control', entity, 'neutral', neutralCondition, progress, recipe);
    // evaluateScaling: output=2, scaling='stacks' → 2 * stacks(4) = 8
    expect(result).toBe(8);
  });

  it('scales an opted-in stat with the entity Charisma multiplier', () => {
    const buff = makeBuff({
      stats: { control: { value: 8, stat: undefined, scalesWithCharisma: true } },
    });
    const entity = makeCraftingEntity({
      charismaMultiplier: 1.25,
      stats: makeCraftingStats({ control: 10 }),
      buffs: [buff],
    });
    const result = getActualStat('control', entity, 'neutral', neutralCondition, progress, recipe);
    expect(result).toBe(20);
  });
});

describe('Nine Fates Flame critical chance (#11941)', () => {
  it('adds the action success bonus above 100% to critical chance', () => {
    const flameBuff = nineFatesFlameIV.buffs![0].buff;
    const entity = makeCraftingEntity({
      stats: makeCraftingStats({ critchance: 4 }),
      buffs: [
        { ...flameBuff, stacks: 1 },
        makeBuff({
          name: 'Harmonious Precision',
          stacks: 11,
          stats: {
            successChanceBonus: { value: 0.05, stat: undefined, scaling: 'stacks' },
            critchance: { value: 5, stat: undefined, scaling: 'stacks' },
          },
        }),
        makeBuff({
          name: "Fate's Favor",
          stacks: 10,
          stats: { successChanceBonus: { value: 0.05, stat: undefined, scaling: 'stacks' } },
        }),
      ],
    });

    const result = getActualStat(
      'critchance',
      entity,
      'neutral',
      neutralCondition,
      makeProgressState(),
      makeRecipeStats(),
    );

    // 4% base + 55% from Harmonious Precision + 5% for 105% action success.
    expect(result).toBe(64);
  });
});

describe('getActualStat — qiCostReduction (multiplicative)', () => {
  const progress = makeProgressState();
  const recipe = makeRecipeStats();

  it('sets qiCostReduction to buff value when entity stat is 0', () => {
    const buff = makeBuff({
      stats: { qiCostReduction: { value: 20, stat: undefined } },
      stacks: 1,
    });
    const entity = makeCraftingEntity({
      stats: makeCraftingStats({ qiCostReduction: 0 }),
      buffs: [buff],
    });
    const result = getActualStat(
      'qiCostReduction',
      entity,
      'neutral',
      neutralCondition,
      progress,
      recipe,
    );
    expect(result).toBe(20);
  });

  it('scales an opted-in cost reduction from the zero baseline', () => {
    const buff = makeBuff({
      stats: {
        qiCostReduction: {
          value: 4,
          stat: undefined,
          scalesWithCharisma: true,
        },
      },
    });
    const entity = makeCraftingEntity({
      charismaMultiplier: 1.25,
      stats: makeCraftingStats({ qiCostReduction: 0 }),
      buffs: [buff],
    });
    const result = getActualStat(
      'qiCostReduction',
      entity,
      'neutral',
      neutralCondition,
      progress,
      recipe,
    );
    expect(result).toBe(5);
  });

  it('multiplies qiCostReduction when entity stat is non-zero', () => {
    const buff = makeBuff({
      stats: { qiCostReduction: { value: 20, stat: undefined } },
      stacks: 1,
    });
    const entity = makeCraftingEntity({
      stats: makeCraftingStats({ qiCostReduction: 10 }),
      buffs: [buff],
    });
    const result = getActualStat(
      'qiCostReduction',
      entity,
      'neutral',
      neutralCondition,
      progress,
      recipe,
    );

    expect(result).toBe(28);
  });

  it('chains two buffs multiplicatively for qiCostReduction', () => {
    const buff1 = makeBuff({
      name: 'b1',
      stats: { qiCostReduction: { value: 20, stat: undefined } },
    });
    const buff2 = makeBuff({
      name: 'b2',
      stats: { qiCostReduction: { value: 10, stat: undefined } },
    });
    const entity = makeCraftingEntity({
      stats: makeCraftingStats({ qiCostReduction: 0 }),
      buffs: [buff1, buff2],
    });
    const result = getActualStat(
      'qiCostReduction',
      entity,
      'neutral',
      neutralCondition,
      progress,
      recipe,
    );

    expect(result).toBe(28);
  });

  it('skips inactive conditional qiCostReduction buffs (eqn false) instead of zeroing the chain', () => {
    const cauldronBuff = makeBuff({
      name: 'cauldron',
      stats: {
        qiCostReduction: {
          value: 15,
          stat: undefined,
          eqn: 'stacks >= 20',
        },
      },
      stacks: 5,
    });
    const alchemicalBuff = makeBuff({
      name: 'alchemical',
      stats: { qiCostReduction: { value: 25, stat: undefined } },
    });
    const entity = makeCraftingEntity({
      stats: makeCraftingStats({ qiCostReduction: 0 }),
      buffs: [cauldronBuff, alchemicalBuff],
    });
    const result = getActualStat(
      'qiCostReduction',
      entity,
      'neutral',
      neutralCondition,
      progress,
      recipe,
    );

    expect(result).toBe(25);
  });

  it('skips inactive conditional qiCostReduction buff when it is processed after an active one', () => {
    const alchemicalBuff = makeBuff({
      name: 'alchemical',
      stats: { qiCostReduction: { value: 25, stat: undefined } },
    });
    const cauldronBuff = makeBuff({
      name: 'cauldron',
      stats: {
        qiCostReduction: {
          value: 15,
          stat: undefined,
          eqn: 'stacks >= 20',
        },
      },
      stacks: 5,
    });
    const entity = makeCraftingEntity({
      stats: makeCraftingStats({ qiCostReduction: 0 }),
      buffs: [alchemicalBuff, cauldronBuff],
    });
    const result = getActualStat(
      'qiCostReduction',
      entity,
      'neutral',
      neutralCondition,
      progress,
      recipe,
    );
    expect(result).toBe(25);
  });

  it('multiplicatively combines active conditional qiCostReduction with another buff', () => {
    const cauldronBuff = makeBuff({
      name: 'cauldron',
      stats: {
        qiCostReduction: {
          value: 15,
          stat: undefined,
          eqn: 'stacks >= 20',
        },
      },
      stacks: 20,
    });
    const alchemicalBuff = makeBuff({
      name: 'alchemical',
      stats: { qiCostReduction: { value: 25, stat: undefined } },
    });
    const entity = makeCraftingEntity({
      stats: makeCraftingStats({ qiCostReduction: 0 }),
      buffs: [cauldronBuff, alchemicalBuff],
    });
    const result = getActualStat(
      'qiCostReduction',
      entity,
      'neutral',
      neutralCondition,
      progress,
      recipe,
    );

    expect(result).toBe(36.25);
  });
});

describe('getActualStat — stabilityCostReduction (multiplicative)', () => {
  const progress = makeProgressState();
  const recipe = makeRecipeStats();

  it('sets stabilityCostPenalty to the positive penalty value', () => {
    const buff = makeBuff({
      stats: { stabilityCostPenalty: { value: 20, stat: undefined } },
      stacks: 1,
    });
    const entity = makeCraftingEntity({
      stats: makeCraftingStats({ stabilityCostReduction: 0 }),
      buffs: [buff],
    });
    const result = getActualStat(
      'stabilityCostPenalty',
      entity,
      'neutral',
      neutralCondition,
      progress,
      recipe,
    );
    expect(result).toBe(20);
  });

  it('multiplies stabilityCostReduction when entity stat is non-zero', () => {
    const buff = makeBuff({
      stats: { stabilityCostReduction: { value: 50, stat: undefined } },
      stacks: 1,
    });
    const entity = makeCraftingEntity({
      stats: makeCraftingStats({ stabilityCostReduction: 0 }),
      buffs: [buff],
    });
    const result = getActualStat(
      'stabilityCostReduction',
      entity,
      'neutral',
      neutralCondition,
      progress,
      recipe,
    );

    expect(result).toBe(50);
  });
});

describe('getActualStat — condition effects on control', () => {
  const progress = makeProgressState({ condition: 'positive' });
  const recipe = makeRecipeStats();

  it('multiplies control by (1 + multiplier) for control condition effect', () => {
    const condEffect = makeConditionEffect('positive', [{ kind: 'control', multiplier: 0.5 }]);
    const entity = makeCraftingEntity({ stats: makeCraftingStats({ control: 10 }) });
    const result = getActualStat('control', entity, 'positive', condEffect, progress, recipe);
    expect(result).toBe(15); // 10 * (1 + 0.5) = 15
  });

  it('stacks multiple control condition effects multiplicatively', () => {
    const condEffect = makeConditionEffect('positive', [
      { kind: 'control', multiplier: 0.5 },
      { kind: 'control', multiplier: 0.2 },
    ]);
    const entity = makeCraftingEntity({ stats: makeCraftingStats({ control: 10 }) });
    const result = getActualStat('control', entity, 'positive', condEffect, progress, recipe);
    // 10 * 1.5 * 1.2 = 18
    expect(result).toBe(18);
  });

  it('control condition effect does not affect intensity', () => {
    const condEffect = makeConditionEffect('positive', [{ kind: 'control', multiplier: 0.5 }]);
    const entity = makeCraftingEntity({ stats: makeCraftingStats({ intensity: 8 }) });
    const result = getActualStat('intensity', entity, 'positive', condEffect, progress, recipe);
    expect(result).toBe(8);
  });

  it('intensity condition effect multiplies intensity', () => {
    const condEffect = makeConditionEffect('positive', [{ kind: 'intensity', multiplier: 0.25 }]);
    const entity = makeCraftingEntity({ stats: makeCraftingStats({ intensity: 8 }) });
    const result = getActualStat('intensity', entity, 'positive', condEffect, progress, recipe);
    expect(result).toBe(10); // 8 * 1.25 = 10
  });
});

describe('getActualStat — condition effects on pool/stability cost', () => {
  const progress = makeProgressState({ condition: 'negative' });
  const recipe = makeRecipeStats();

  it('resolves a stability condition into a positive penalty', () => {
    const condEffect = makeConditionEffect('negative', [{ kind: 'stability', multiplier: 1.5 }]);
    const entity = makeCraftingEntity({
      stats: makeCraftingStats({ stabilityCostPenalty: 0 }),
    });
    const result = getActualStat(
      'stabilityCostPenalty',
      entity,
      'negative',
      condEffect,
      progress,
      recipe,
    );
    expect(result).toBe(50); // 100 * 1.5
  });

  it('resolves a pool condition into a positive penalty', () => {
    const condEffect = makeConditionEffect('negative', [{ kind: 'pool', multiplier: 2.0 }]);
    const entity = makeCraftingEntity({ stats: makeCraftingStats({ qiCostPenalty: 0 }) });
    const result = getActualStat('qiCostPenalty', entity, 'negative', condEffect, progress, recipe);
    expect(result).toBe(100); // 100 * 2.0
  });

  it('condition effects only apply to matching condition slot (neutral has no effects)', () => {
    const condEffect = makeConditionEffect('negative', [{ kind: 'control', multiplier: 1.0 }]);
    const entity = makeCraftingEntity({ stats: makeCraftingStats({ control: 10 }) });
    // condition passed as 'neutral' → neutral slot has no effects
    const result = getActualStat('control', entity, 'neutral', condEffect, progress, recipe);
    expect(result).toBe(10);
  });
});

describe('getActualStat — variables injection', () => {
  const recipe = makeRecipeStats({ completion: 20, perfection: 15, stability: 12 });

  it('injects progress fields into variables (completion scaling)', () => {
    // A buff scaling on 'completion' variable
    const buff = makeBuff({
      stats: { control: { value: 1, stat: undefined, scaling: 'completion' } },
      stacks: 1,
    });
    const progress = makeProgressState({ completion: 6 });
    const entity = makeCraftingEntity({
      stats: makeCraftingStats({ control: 0 }),
      buffs: [buff],
    });
    const result = getActualStat('control', entity, 'neutral', neutralCondition, progress, recipe);
    // evaluateScaling({value:1, scaling:'completion'}, {completion:6, stacks:1}, 1) = 1 * 6 = 6
    expect(result).toBe(6);
  });

  it('injects buff.name as variable (for buff-dependent scaling)', () => {
    const buff = makeBuff({
      name: 'myBuff',
      stats: { control: { value: 1, stat: undefined, scaling: 'myBuff' } },
      stacks: 3,
    });
    const progress = makeProgressState();
    const entity = makeCraftingEntity({
      stats: makeCraftingStats({ control: 0 }),
      buffs: [buff],
    });
    const result = getActualStat('control', entity, 'neutral', neutralCondition, progress, recipe);
    // variables['myBuff'] = buff.stacks = 3 → scaling with scaling='myBuff' gives 1 * 3 = 3
    expect(result).toBe(3);
  });
});

// ─── getVariablesFromCraftingEntity ─────────────────────────────────────────

describe('getVariablesFromCraftingEntity', () => {
  const progress = makeProgressState({ completion: 5, perfection: 3, stability: 4 });

  it('includes all crafting statistics as keys', () => {
    const entity = makeCraftingEntity();
    const recipe = makeRecipeStats();
    const vars = getVariablesFromCraftingEntity(entity, recipe, progress);
    const expectedKeys = [
      'maxpool',
      'pool',
      'maxtoxicity',
      'toxicity',
      'resistance',
      'itemEffectiveness',
      'control',
      'intensity',
      'critchance',
      'critmultiplier',
      'pillsPerRound',
      'qiCostReduction',
      'stabilityCostReduction',
      'successChanceBonus',
    ];
    for (const key of expectedKeys) {
      expect(vars).toHaveProperty(key);
    }
  });

  it('reflects entity stat values for neutral condition with no buffs', () => {
    const entity = makeCraftingEntity({
      stats: makeCraftingStats({ control: 12, intensity: 9 }),
    });
    const recipe = makeRecipeStats({ conditionType: neutralCondition });
    const vars = getVariablesFromCraftingEntity(entity, recipe, progress);
    expect(vars.control).toBe(12);
    expect(vars.intensity).toBe(9);
  });

  it('applies buffs when computing variable values', () => {
    const buff = makeBuff({
      stats: { control: { value: 5, stat: undefined } },
      stacks: 1,
    });
    const entity = makeCraftingEntity({
      stats: makeCraftingStats({ control: 10 }),
      buffs: [buff],
    });
    const recipe = makeRecipeStats({ conditionType: neutralCondition });
    const vars = getVariablesFromCraftingEntity(entity, recipe, progress);
    expect(vars.control).toBe(15);
  });
});
