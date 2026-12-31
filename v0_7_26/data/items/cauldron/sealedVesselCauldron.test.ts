/**
 * The Sealed Vessel Cauldron seals the craft's maximum stability. Two rules,
 * both engine-level:
 *
 *   1. The ceiling drops one every action, even for techniques carrying
 *      `noMaxStabilityLoss` (which normally buy their way out of the drop).
 *   2. Nothing can raise the ceiling back up. `maxStability` effects that would
 *      restore it are dropped; ones that lower it still land.
 *
 * The seal sits on every variant. The stabilize payoff is earned: nothing at Qi
 * Condensation, completion at Core Formation, completion and perfection at the
 * Core Formation S. Both engine rules are gated on the buff's
 * `sealedMaxStability` flag, so the last two cases pin that an entity without
 * the cauldron is untouched.
 */

import { describe, it, expect } from 'vitest';
import {
  sealedVesselCauldron,
  sealedVesselCauldronIV,
  sealedVesselCauldronSIV,
} from './sealedVesselCauldron';
import { createBuff } from '../../../store/slices/crafting/craftingEffects';
import { changeMaxStability } from '../../../store/slices/crafting/changeMaxStability';
import { doExecuteBuff } from '../../../store/slices/crafting/craftingActions';
import { processTurn } from '../../../store/slices/crafting/turnHandling';
import type { CraftingEntity } from '../../../types/entity';
import type { CraftingBuff } from '../../../types/craftingBuff';
import type { CraftingRecipeStats, CraftingTechnique } from '../../../types/craftingTechnique';
import type { CraftingState, ProgressState } from '../../../types/craftingState';
import type { RecipeConditionEffect } from '../../../types/crafting';
import type { CauldronItem, RecipeItem } from '../../../types/item';

const buffOf = (cauldron: CauldronItem): CraftingBuff =>
  cauldron.buffs?.[0]?.buff ??
  (() => {
    throw new Error(`Sealed Vessel buff missing on ${cauldron.name}`);
  })();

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
  completion: 1400,
  perfection: 1400,
  stability: 50,
  conditionType: makeRecipeConditionEffect(),
  harmonyType: 'forge',
});

const makeCraftingStats = () => ({
  maxpool: 200,
  pool: 200,
  maxtoxicity: 50,
  toxicity: 0,
  resistance: 0,
  itemEffectiveness: 0,
  control: 100,
  intensity: 100,
  critchance: 0,
  critmultiplier: 100,
  overcrit: 0,
  overcritCapBonus: 0,
  pillsPerRound: 1,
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
});

const makeCraftingEntity = (cauldron: CauldronItem): CraftingEntity => ({
  realm: 'qiCondensation',
  image: 'player.png',
  stats: makeCraftingStats(),
  skillBonus: 0,
  craftSkill: 0,
  equipment: [cauldron],
  techniques: [],
  buffs: [],
  messages: [],
  animations: [],
});

const makeProgressState = (): ProgressState => ({
  completion: 0,
  perfection: 0,
  stability: 50,
  stabilityPenalty: 0,
  condition: 'neutral',
  nextConditions: ['neutral', 'neutral', 'neutral'],
  harmony: 0,
  step: 0,
  effectTracking: {},
  actionTracking: {},
  pillTracking: {},
});

const makeMinimalItem = () =>
  ({
    kind: 'material' as const,
    name: 'Test Material',
    description: 'A test material',
    icon: 'test',
    stacks: 1,
    rarity: 'mundane' as const,
    realm: 'qiCondensation' as const,
  }) as RecipeItem['baseItem'];

const makeRecipeItem = (): RecipeItem => ({
  kind: 'recipe',
  name: 'Test Recipe',
  description: 'A test recipe',
  icon: 'test',
  stacks: 1,
  rarity: 'mundane',
  realm: 'qiCondensation',
  baseItem: makeMinimalItem(),
  perfectItem: makeMinimalItem(),
  realmProgress: 'Late',
  difficulty: 'easy',
  ingredients: [],
});

/** `processTurn` reads the recipe and its stats off the state, so both are set. */
const makeState = (recipe: CraftingRecipeStats): CraftingState => ({
  consumedPills: 0,
  craftingLog: [],
  recipe: makeRecipeItem(),
  recipeStats: recipe,
});

/** A stabilize that would normally skip the per-action max stability drop. */
const makeProtectedStabilize = (): CraftingTechnique => ({
  name: 'Test Stabilize',
  icon: 'stabilize.png',
  poolCost: 0,
  stabilityCost: 0,
  successChance: 1,
  cooldown: 0,
  noMaxStabilityLoss: true,
  effects: [],
  currentCooldown: 0,
  type: 'stabilize',
  realm: 'qiCondensation',
});

/** Sets up an entity holding the given cauldron's buff, ready to act. */
const setup = (cauldron: CauldronItem) => {
  const entity = makeCraftingEntity(cauldron);
  const recipe = makeRecipeStats();
  const state = makeState(recipe);
  const progress = makeProgressState();
  createBuff(buffOf(cauldron), 1, entity, entity.animations, state);
  return { entity, state, recipe, progress };
};

const stabilize = (
  entity: CraftingEntity,
  recipe: CraftingRecipeStats,
  progress: ProgressState,
  state: CraftingState,
) => {
  const buff = entity.buffs.find((b) => b.name.startsWith('Sealed Vessel'));
  if (!buff) throw new Error('No Sealed Vessel buff');
  doExecuteBuff(buff, entity, recipe, progress, state, 'stabilize');
};

describe('Sealed Vessel Cauldron - the ceiling only falls', () => {
  it('drops max stability on a noMaxStabilityLoss technique', () => {
    const { entity, state, recipe, progress } = setup(sealedVesselCauldron);

    processTurn(entity, progress, state, recipe, makeProtectedStabilize(), new Set());

    expect(progress.stabilityPenalty).toBe(1);
  });

  it('keeps dropping the ceiling every action', () => {
    const { entity, state, recipe, progress } = setup(sealedVesselCauldron);

    for (let i = 0; i < 4; i++) {
      processTurn(entity, progress, state, recipe, makeProtectedStabilize(), new Set());
    }

    expect(progress.stabilityPenalty).toBe(4);
  });

  it('clamps current stability down to the falling ceiling', () => {
    const { entity, state, recipe, progress } = setup(sealedVesselCauldron);

    for (let i = 0; i < 3; i++) {
      processTurn(entity, progress, state, recipe, makeProtectedStabilize(), new Set());
    }

    expect(progress.stability).toBe(recipe.stability - progress.stabilityPenalty);
  });

  it('refuses to restore max stability', () => {
    const { entity, state, recipe, progress } = setup(sealedVesselCauldron);
    progress.stabilityPenalty = 10;

    changeMaxStability(5, entity, progress, entity.animations, recipe, state);

    expect(progress.stabilityPenalty).toBe(10);
  });

  it('still allows max stability to be lowered further', () => {
    const { entity, state, recipe, progress } = setup(sealedVesselCauldron);
    progress.stabilityPenalty = 10;

    changeMaxStability(-5, entity, progress, entity.animations, recipe, state);

    expect(progress.stabilityPenalty).toBe(15);
  });
});

describe('Sealed Vessel Cauldron - stabilize advances the craft', () => {
  it('grants nothing on stabilize at Qi Condensation', () => {
    const { entity, state, recipe, progress } = setup(sealedVesselCauldron);

    stabilize(entity, recipe, progress, state);

    expect(progress.completion).toBe(0);
    expect(progress.perfection).toBe(0);
  });

  it('grants completion on stabilize at Core Formation', () => {
    const { entity, state, recipe, progress } = setup(sealedVesselCauldronIV);

    stabilize(entity, recipe, progress, state);

    // 3 x intensity (100).
    expect(progress.completion).toBe(300);
    expect(progress.perfection).toBe(0);
  });

  it('adds perfection at the Core Formation S', () => {
    const { entity, state, recipe, progress } = setup(sealedVesselCauldronSIV);

    stabilize(entity, recipe, progress, state);

    // 3 x intensity (100), 3 x control (100).
    expect(progress.completion).toBe(300);
    expect(progress.perfection).toBe(300);
  });

  it('does nothing on a fusion action', () => {
    const { entity, state, recipe, progress } = setup(sealedVesselCauldronSIV);

    const buff = entity.buffs.find((b) => b.name.startsWith('Sealed Vessel'));
    if (!buff) throw new Error('No Sealed Vessel buff');
    doExecuteBuff(buff, entity, recipe, progress, state, 'fusion');

    expect(progress.completion).toBe(0);
    expect(progress.perfection).toBe(0);
  });
});

describe('Sealed Vessel Cauldron - crafts without it are untouched', () => {
  it('leaves noMaxStabilityLoss working when no buff seals the ceiling', () => {
    const entity = makeCraftingEntity(sealedVesselCauldron);
    const recipe = makeRecipeStats();
    const state = makeState(recipe);
    const progress = makeProgressState();

    processTurn(entity, progress, state, recipe, makeProtectedStabilize(), new Set());

    expect(progress.stabilityPenalty).toBe(0);
  });

  it('leaves max stability restorable when no buff seals the ceiling', () => {
    const entity = makeCraftingEntity(sealedVesselCauldron);
    const recipe = makeRecipeStats();
    const state = makeState(recipe);
    const progress = makeProgressState();
    progress.stabilityPenalty = 10;

    changeMaxStability(5, entity, progress, entity.animations, recipe, state);

    expect(progress.stabilityPenalty).toBe(5);
  });
});
