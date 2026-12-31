import type { HarmonyTypeConfig, RecipeHarmonyType } from '../types/crafting';
import type { CraftingTechnique } from '../types/craftingTechnique';
import type { HarmonyData } from '../types/craftingState';
import { eccentricDecreeHarmony } from './eccentricDecree';
import { enhancingEchoHarmony } from './enhancingEcho';
import { registeredHarmonyConfigs } from './order';

// Standalone crafting calculations can run before the game loads the full registry.
const builtInEffects: Partial<Record<RecipeHarmonyType, HarmonyTypeConfig>> = {
  eccentricDecree: eccentricDecreeHarmony,
  enhancingEcho: enhancingEchoHarmony,
};

export const getHarmonyEffectConfig = (type: RecipeHarmonyType) =>
  (registeredHarmonyConfigs ?? builtInEffects)[type];

/** The live multiplier the active harmony applies to an action's Qi Pool cost
 *  (1 when the harmony does not change it). Shared by the action button, tooltip,
 *  and engine so the shown cost matches what is spent. */
export const getHarmonyQiCostMultiplier = (
  technique: CraftingTechnique,
  harmonyType: RecipeHarmonyType | undefined,
  harmonyData: HarmonyData | undefined,
): number => {
  if (!harmonyType || !harmonyData) return 1;
  return getHarmonyEffectConfig(harmonyType)?.qiCostMultiplier?.(technique, harmonyData) ?? 1;
};

/** The live multiplier the active harmony applies to an action's Stability cost
 *  (1 when the harmony does not change it). Shared by the action button, tooltip,
 *  and engine so the shown cost matches what is spent. */
export const getHarmonyStabilityCostMultiplier = (
  technique: CraftingTechnique,
  harmonyType: RecipeHarmonyType | undefined,
  harmonyData: HarmonyData | undefined,
): number => {
  if (!harmonyType || !harmonyData) return 1;
  return getHarmonyEffectConfig(harmonyType)?.stabilityCostMultiplier?.(technique, harmonyData) ?? 1;
};
