import { harmonyConfigs } from '../harmony';
import { CraftingRecipeStats } from '../types/craftingTechnique';

/**
 * Sublime crafts scale their completion + perfection targets by the chosen
 * harmony's complexity multiplier when the craft starts (see craftingSlice).
 * Recipe screens grade recorded bests against the unscaled recipe targets, so
 * anything comparing an in-craft value to a recorded best needs the targets
 * without that scaling applied.
 */
export const getBaseCraftTargets = (
  recipeStats: CraftingRecipeStats,
  isSublimeCraft: boolean | undefined,
): { completion: number; perfection: number } => {
  if (!isSublimeCraft) {
    return { completion: recipeStats.completion, perfection: recipeStats.perfection };
  }

  const complexity = harmonyConfigs[recipeStats.harmonyType].complexityMultiplier;
  if (complexity <= 0) {
    return { completion: recipeStats.completion, perfection: recipeStats.perfection };
  }

  return {
    completion: Math.round(recipeStats.completion / complexity),
    perfection: Math.round(recipeStats.perfection / complexity),
  };
};
