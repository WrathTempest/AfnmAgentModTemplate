import { InventoryItemState } from '../types/reduxState';
import { RecipeItem } from '../types/item';
import { countIngredientAcrossVariants } from './ingredientVariants';

/** Minimal inventory shape the helper needs to test craftability. */
export interface ProducingRecipeInventory {
  items: InventoryItemState[];
  storage: InventoryItemState[];
}

const displayedProducedItemNames = (recipe: RecipeItem): string[] => {
  if (recipe.displaySublime && recipe.sublimeItem) return [recipe.sublimeItem.name];
  if (recipe.displayPerfect && recipe.perfectItem) return [recipe.perfectItem.name];
  const names: string[] = [];
  if (recipe.baseItem) names.push(recipe.baseItem.name);
  if (recipe.perfectItem) names.push(recipe.perfectItem.name);
  if (recipe.sublimeItem) names.push(recipe.sublimeItem.name);
  return names;
};

const isCraftableFromInventory = (
  recipe: RecipeItem,
  inventory: ProducingRecipeInventory,
): boolean => {
  if (recipe.ingredients.length === 0) return true;
  return recipe.ingredients.every(
    (ingredient) =>
      countIngredientAcrossVariants(inventory, ingredient.item.name) >= ingredient.quantity,
  );
};

/** Picks the recipe to link to from an ingredient, excluding the current recipe
 *  and any breadcrumb ancestors. Prefers a craftable candidate, else first. */
export const findProducingRecipe = (
  recipes: RecipeItem[],
  ingredientName: string,
  excluded: ReadonlySet<string>,
  inventory: ProducingRecipeInventory,
): RecipeItem | undefined => {
  const candidates = recipes.filter(
    (r) => !excluded.has(r.name) && displayedProducedItemNames(r).includes(ingredientName),
  );
  if (candidates.length === 0) return undefined;
  return candidates.find((r) => isCraftableFromInventory(r, inventory)) ?? candidates[0];
};
