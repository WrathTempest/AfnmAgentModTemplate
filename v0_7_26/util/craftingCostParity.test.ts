/**
 * Sanity check: the action's shown cost must equal what the engine actually
 * spends for a vanilla technique with no buffs and no masteries.
 */

import { describe, it, expect } from 'vitest';
import { cloneDeep } from 'lodash';
import { efficientFusion } from '../data/crafting/mountainActions';
import { neutralCondition } from '../data/crafting/conditions';
import { doExecuteTechnique } from '../store/slices/crafting/craftingActions';
import { getActionCost } from './getActionCost';
import type { CraftingEntity } from '../types/entity';
import type { CraftingRecipeStats, CraftingTechnique } from '../types/craftingTechnique';
import type { CraftingState, ProgressState } from '../types/craftingState';
import type { RecipeConditionEffect, RecipeHarmonyType } from '../types/crafting';

const makeRecipeStats = (
  conditionType: RecipeConditionEffect,
  harmonyType: RecipeHarmonyType,
): CraftingRecipeStats => ({
  completion: 1400,
  perfection: 1400,
  stability: 200,
  conditionType,
  harmonyType,
});

const makeEntity = (stabilityCostReduction: number): CraftingEntity => ({
  realm: 'coreFormation',
  image: 'player.png',
  stats: {
    maxpool: 2000,
    pool: 2000,
    maxtoxicity: 50,
    toxicity: 0,
    resistance: 0,
    itemEffectiveness: 0,
    control: 100,
    intensity: 100,
    // Crits are noise here; suppress them the same way the preview simulation does.
    critchance: -1000000000,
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
    stabilityCostReduction,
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

const makeProgress = (): ProgressState => ({
  completion: 0,
  perfection: 0,
  stability: 200,
  stabilityPenalty: 0,
  condition: 'neutral',
  nextConditions: ['neutral', 'neutral', 'neutral'],
  harmony: 0,
  step: 0,
  effectTracking: {},
  actionTracking: {},
  pillTracking: {},
  harmonyTypeData: { recommendedTechniqueTypes: [] },
});

const spentCosts = (
  technique: CraftingTechnique,
  entity: CraftingEntity,
  recipe: CraftingRecipeStats,
  progress: ProgressState,
) => {
  const state: CraftingState = {
    consumedPills: 0,
    craftingLog: [],
    player: entity,
    recipeStats: recipe,
    progressState: progress,
  };
  const beforeStability = progress.stability;
  const beforePool = entity.stats.pool;
  doExecuteTechnique(technique, entity, recipe, progress, state);
  return {
    poolCost: beforePool - entity.stats.pool,
    stabilityCost: beforeStability - progress.stability,
  };
};

describe('crafting action cost parity', () => {
  it.each([
    { qiCostReduction: 20, qiCostPenalty: 0, stabilityCostReduction: 30, stabilityCostPenalty: 0 },
    { qiCostReduction: 0, qiCostPenalty: 20, stabilityCostReduction: 0, stabilityCostPenalty: 30 },
    {
      qiCostReduction: 20,
      qiCostPenalty: 30,
      stabilityCostReduction: 30,
      stabilityCostPenalty: 20,
    },
    {
      qiCostReduction: 100,
      qiCostPenalty: 30,
      stabilityCostReduction: 100,
      stabilityCostPenalty: 20,
    },
  ])('spends the displayed costs with reduction and penalty stats %j', (stats) => {
    const recipe = makeRecipeStats(neutralCondition, 'forge');
    const technique = { ...cloneDeep(efficientFusion), poolCost: 100, stabilityCost: 100 };
    const entity = makeEntity(0);
    Object.assign(entity.stats, stats);
    const shown = getActionCost(technique, entity, recipe, makeProgress());
    const spent = spentCosts(cloneDeep(technique), cloneDeep(entity), recipe, makeProgress());
    expect(spent).toEqual(shown);
  });

  it('Efficient Fusion spends exactly its stated Stability cost', () => {
    const recipe = makeRecipeStats(neutralCondition, 'forge');
    const technique = cloneDeep(efficientFusion);

    const shown = getActionCost(technique, makeEntity(0), recipe, makeProgress());
    const spent = spentCosts(cloneDeep(technique), makeEntity(0), recipe, makeProgress());

    expect(shown.stabilityCost).toBe(10);
    expect(spent.stabilityCost).toBe(shown.stabilityCost);
  });
});
