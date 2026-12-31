import type { RecipeItem } from '../types/item';

const craftingRecipes = new Map<string, RecipeItem>();

export const registerCraftingRecipe = (recipe: RecipeItem): void => {
  craftingRecipes.set(recipe.name, recipe);
};

export const registerCraftingRecipes = (recipes: Iterable<RecipeItem>): void => {
  for (const recipe of recipes) {
    registerCraftingRecipe(recipe);
  }
};

export const unregisterCraftingRecipe = (recipeName: string): void => {
  craftingRecipes.delete(recipeName);
};

/** Returns true when a currently registered recipe produces the given item. */
export const hasCraftingRecipe = (itemName: string): boolean => {
  for (const recipe of craftingRecipes.values()) {
    if (
      recipe.baseItem.name === itemName ||
      recipe.perfectItem.name === itemName ||
      recipe.sublimeItem?.name === itemName
    ) {
      return true;
    }
  }

  return false;
};
