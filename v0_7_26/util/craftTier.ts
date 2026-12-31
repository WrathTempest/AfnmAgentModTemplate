import { RecipeItem } from '../types/item';

export type CraftTier = 'failed' | 'sublime' | 'perfect' | 'basic';

/**
 * Determine which craft tier the player's completed craft falls into, based
 * on the threshold crossings the completion and perfection rolls achieved
 * and whether the player opted into a sublime craft (i.e. picked a harmony).
 *
 * Sublime requires BOTH completion and perfection to cross their first
 * threshold AND the player to be doing a sublime craft. The recipe does NOT
 * need to declare an explicit `sublimeItem`. Recipes whose perfection effect
 * is 'quality' can produce a sublime result that upgrades the perfectItem
 * with a harmony augment, even without a dedicated `sublimeItem` entry.
 */
export const determineCraftTier = (
  completionSuccess: number,
  perfectionSuccess: number,
  recipe: Pick<RecipeItem, 'isSublimeCraft'>,
): CraftTier => {
  if (completionSuccess === 0) return 'failed';
  if (completionSuccess > 1 && perfectionSuccess > 1 && recipe.isSublimeCraft) return 'sublime';
  if (perfectionSuccess > 0) return 'perfect';
  return 'basic';
};