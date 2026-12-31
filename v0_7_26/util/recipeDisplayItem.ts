import { Item, RecipeItem } from '../types/item';

/**
 * Resolves the item a recipe renders as on its main tile/icon (the item whose
 * icon is shown in the recipe list, research screen, compendium, etc.).
 *
 * Recipes can opt into showing their Sublime or Perfect tier's icon via
 * `displaySublime` or `displayPerfect`. Sublime takes precedence when both are
 * set. A recipe without either flag shows its base item.
 *
 * `RecipeItem.baseItem` and `RecipeItem.perfectItem` are declared required, so
 * the type checker never questions reading them. At runtime they can still go
 * missing: mod hooks are `any`-typed at the boundary, and a buggy
 * `onModifyRecipeIngredients` hook can hand back a recipe object that dropped
 * them (see the guard in `deriveRecipeDifficulty.ts`). The naive
 *
 *   recipe.displaySublime ? recipe.sublimeItem : recipe.baseItem
 *
 * then yields `undefined`, and the first thing `ItemTooltip` does with an item
 * is read `item.kind`, which throws
 * "Cannot read properties of undefined (reading 'kind')".
 *
 * This mirrors the fallback `RecipesComponent`, `groupItems` and
 * `researchUtils` already use, so every recipe tile agrees on which item it is
 * showing and a half-built recipe degrades to its base item instead of taking
 * down the screen.
 */
export const getRecipeDisplayItem = (recipe: RecipeItem): Item => {
  return (
    (recipe.displaySublime && recipe.sublimeItem) ||
    (recipe.displayPerfect && recipe.perfectItem) ||
    recipe.baseItem
  );
};
