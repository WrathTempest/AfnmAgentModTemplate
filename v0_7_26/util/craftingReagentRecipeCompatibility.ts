import type { CraftingReagentItem } from '../types/item';
import { realms } from '../types/realm';
import type { Realm } from '../types/realm';

/**
 * Whether a tier-limited reagent can improve the selected recipe. Tier-limited
 * reagents do not apply to mundane recipes. Realm-agnostic recipes use the
 * game's default Body Forging realm for tier checks.
 */
export const canReagentImproveRecipe = (
  reagent: CraftingReagentItem,
  recipeRealm: Realm | 'any',
): boolean => {
  if (reagent.maximumRecipeRealm === undefined) return true;

  const effectiveRecipeRealm = recipeRealm === 'any' ? 'bodyForging' : recipeRealm;
  const recipeTier = realms.indexOf(effectiveRecipeRealm);
  const maximumRecipeTier = realms.indexOf(reagent.maximumRecipeRealm);
  return recipeTier > 0 && recipeTier <= maximumRecipeTier;
};
