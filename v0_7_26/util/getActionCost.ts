import { floorCraftingCost, getCraftingCostMultiplier } from './craftingCostStats';
import { CraftingEntity, CraftingRecipeStats, CraftingTechnique, ProgressState } from '../types';
import { getVariablesFromCraftingEntity } from './craftingUtils';
import { getHarmonyQiCostMultiplier, getHarmonyStabilityCostMultiplier } from '../harmony/effectConfigs';

export interface ActionCost {
  /** Final Qi (pool) cost after condition effects and buff modifiers are applied. */
  poolCost: number;
  /** Final Stability cost after condition effects and buff modifiers are applied. */
  stabilityCost: number;
}

/** Condition modifiers are already included in the resolved reduction and penalty stats. */
export const calculatePoolCost = (
  rawCost: number,
  qiCostReduction: number | undefined,
  poolCostFlat?: number,
  qiCostPenalty?: number,
): number =>
  floorCraftingCost(
    Math.max(0, rawCost + (poolCostFlat ?? 0)) *
      getCraftingCostMultiplier(qiCostReduction, qiCostPenalty),
  );

/** Returns the positive stability spent, with the same rounding as the engine. */
export const calculateStabilityCost = (
  rawCost: number,
  stabilityCostReduction: number | undefined,
  stabilityCostPenalty?: number,
): number =>
  floorCraftingCost(
    rawCost * getCraftingCostMultiplier(stabilityCostReduction, stabilityCostPenalty),
  );

/**
 * Calculate the final Qi (pool) and Stability costs for a crafting technique after
 * all modifiers are applied: condition effects, buff cost-percentage modifiers, the
 * active harmony's cost multiplier, and mastery reductions already baked into the
 * technique.
 *
 * This is the ONE place an action's price is decided. The action button, the
 * technique tooltip and the engine (doExecuteTechnique) all call it with the same
 * pre-action state, so what the player is shown is always exactly what is spent.
 * Never re-derive a cost from `variables` at a call site.
 *
 * Pass the technique through `craftingTechniqueFromKnown` first so that mastery
 * cost reductions (mastery kinds: 'poolcost' / 'stabilitycost') are already reflected
 * as reduced `poolCost` / `stabilityCost` values on the technique object.
 *
 * @param technique - Fully resolved crafting technique.
 * @param entity    - Current crafting entity (buffs, stats).
 * @param recipe    - Recipe stats (condition effect tables).
 * @param progress  - Current crafting progress (active condition, harmony, etc.).
 * @returns Final pool (Qi) and stability costs as non-negative integers.
 */
export const getActionCost = (
  technique: CraftingTechnique,
  entity: CraftingEntity,
  recipe: CraftingRecipeStats,
  progress: ProgressState,
  variables = getVariablesFromCraftingEntity(entity, recipe, progress),
): ActionCost => {
  const poolCost = technique.noQiCost
    ? 0
    : Math.floor(
        calculatePoolCost(
          technique.poolCost,
          variables.qiCostReduction,
          variables.poolCostFlat,
          variables.qiCostPenalty,
        ) * getHarmonyQiCostMultiplier(technique, recipe.harmonyType, progress.harmonyTypeData),
      );

  const stabilityCost =
    technique.stabilityCost > 0
      ? Math.floor(
          calculateStabilityCost(
            technique.stabilityCost,
            variables.stabilityCostReduction,
            variables.stabilityCostPenalty,
          ) *
            getHarmonyStabilityCostMultiplier(
              technique,
              recipe.harmonyType,
              progress.harmonyTypeData,
            ),
        )
      : 0;

  return { poolCost, stabilityCost };
};
