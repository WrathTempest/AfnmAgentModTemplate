import type { CraftingPillItem, CraftingReagentItem } from '../types/item';
import type { Realm } from '../types/realm';
import { canReagentImproveRecipe } from './craftingReagentRecipeCompatibility';
import { getEffectivePillToxicity } from './getEffectivePillToxicity';
import { getToxicityMultiplier } from './getResistance';

export interface CraftingQuickAccessDisableContext {
  /** The crafting pill or reagent being shown in the quick-access bar. */
  fullItem: CraftingPillItem | CraftingReagentItem;
  /** Item uses already consumed this crafting round. */
  consumedPills: number;
  /** Item uses allowed per round. */
  pillsPerRound: number;
  /** Current toxicity on the crafting player. */
  currentToxicity: number;
  /** Maximum toxicity the player can hold during a craft. */
  maxToxicity: number;
  /** Player realm, used to scale the pill/reagent toxicity. */
  playerRealm: Realm;
  /** Player resistance percent, used to scale the toxicity. */
  resistancePercent: number;
  /** Current step (0-based) of the craft. Reagents only fire on step 0. */
  step: number;
  /** Realm of the selected recipe, used to enforce reagent tier limits. */
  recipeRealm?: Realm | 'any';
}

/**
 * Decide whether the crafting quick-access bar should disable a pill or
 * reagent slot. A slot is disabled when any of the following holds:
 *
 * - the player has no inventory stacks of the item,
 * - the per-round item cap has been reached (`consumedPills >= pillsPerRound`),
 * - the item is a reagent and the craft is past the first step, or
 * - the item is a pill or reagent whose toxicity would push the crafter
 *   past their maxToxicity. This applies symmetrically to both item kinds:
 *   a reagent that would exceed maxToxicity must be disabled with the same
 *   fidelity as a crafting pill, otherwise quick-access consumption can
 *   silently bypass the ceiling the dialog enforces (issue #8456).
 */
export const shouldDisableCraftingQuickAccessItem = (
  context: CraftingQuickAccessDisableContext,
): boolean => {
  const {
    fullItem,
    consumedPills,
    pillsPerRound,
    currentToxicity,
    maxToxicity,
    playerRealm,
    resistancePercent,
    step,
    recipeRealm,
  } = context;

  // Base availability: out-of-stack items cannot be consumed, and the
  // per-round item-use cap is global across pills and reagents.
  if (fullItem.stacks <= 0) return true;
  if (consumedPills >= pillsPerRound) return true;

  // Reagents are restricted to the first step of a craft (matching the
  // dialog's reagent-tab toggle).
  if (fullItem.kind === 'reagent' && step !== 0) return true;
  if (
    fullItem.kind === 'reagent' &&
    recipeRealm !== undefined &&
    !canReagentImproveRecipe(fullItem, recipeRealm)
  ) {
    return true;
  }

  // Toxicity gate: applies to BOTH pills and reagents. Items with a base
  // toxicity of 0 do not push the bar and never need gating here.
  if (fullItem.toxicity <= 0) return false;
  const toxMultiplier = getToxicityMultiplier(resistancePercent);
  const itemTox = Math.max(
    1,
    Math.floor(getEffectivePillToxicity(fullItem, playerRealm, toxMultiplier)),
  );
  return itemTox + currentToxicity > maxToxicity;
};
