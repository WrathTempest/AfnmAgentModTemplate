import { craftThresholdProgress } from '../screens/crafting/craftThresholdProgress';
import type { RootState } from '../store';
import {
  getBonusAndChance,
  getCraftingVariables,
  getMaxStepsBoost,
  shouldAutoCompleteCraft,
} from '../util/craftingUtils';

export function readActiveCraft(state: RootState) {
  const { player, recipe, recipeStats, progressState, craftResult, consumedPills } = state.crafting;
  if (!player || !recipe || !recipeStats || !progressState) return;

  return {
    player,
    recipe,
    recipeStats,
    progressState,
    craftResult,
    consumedPills: consumedPills ?? 0,
    variables: getCraftingVariables(player, recipeStats, progressState),
    craftComplete:
      !!craftResult ||
      shouldAutoCompleteCraft(
        progressState,
        recipe,
        recipeStats,
        state.player.player.realm,
        getMaxStepsBoost(player),
      ),
  };
}

export function compactCraftState(craft: NonNullable<ReturnType<typeof readActiveCraft>>) {
  const { progressState, player, recipe, recipeStats, variables, craftResult } = craft;
  const {
    step,
    completion,
    perfection,
    harmony,
    stability,
    stabilityPenalty,
    condition,
    nextConditions,
    lastActionType,
    harmonyTypeData,
  } = progressState;
  const perfectionScore = getBonusAndChance(perfection, recipeStats.perfection);
  const requiredTier = recipe.customThreshold?.threshold;
  const quality = craftThresholdProgress(perfectionScore, !!recipe.sublimeItem, requiredTier ?? 0);

  return {
    recipe: recipe.name,
    craftComplete: craft.craftComplete,
    progress: {
      step,
      completion,
      perfection,
      harmony,
      stability,
      stabilityPenalty,
      condition,
      nextConditions,
      lastActionType,
      harmonyTypeData,
    },
    resources: {
      pool: variables.pool,
      maxpool: variables.maxpool,
      control: variables.control,
      intensity: variables.intensity,
      toxicity: variables.toxicity,
      maxtoxicity: variables.maxtoxicity,
      qiDroplets: variables.qiDroplets,
      consumedPills: craft.consumedPills,
      buffStacks: Object.fromEntries(
        player.buffs.filter((buff) => buff.stacks > 0).map((buff) => [buff.name, buff.stacks]),
      ),
    },
    qualityTier: {
      currentTier: quality.sure,
      possibleTier: quality.possible,
      requiredTier,
      finalTier: craftResult?.qualityTiers,
    },
    targets: {
      completion: recipeStats.completion,
      perfection: recipeStats.perfection,
      stability: recipeStats.stability,
      harmonyType: recipeStats.harmonyType,
    },
    result: craftResult?.state,
  };
}
