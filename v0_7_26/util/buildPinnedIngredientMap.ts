import { itemMap } from '../data/items/items';
import { PinnedReforgeItem } from '../types/reduxState';
import { RecipeItem } from '../types/item';
import { Translatable } from '../types/translatable';

import { getFullItem } from './getFullItem';
import {
  buildUpgradeResultItem,
  buildReforgeResultItem,
  deriveUpgradeRequirements,
  deriveReforgeRequirements,
} from '../screens/reforge/equipmentUpgradeUtils';
import { applyRecipeIngredientsHook } from './deriveRecipeDifficulty';

export interface PinnedIngredientEntry {
  recipeName: string;
  recipeDisplayName: Translatable;
  quantity: number;
}

export type PinnedIngredientMap = Map<string, PinnedIngredientEntry[]>;

const addEntry = (map: PinnedIngredientMap, itemName: string, entry: PinnedIngredientEntry) => {
  const existing = map.get(itemName) ?? [];
  const existingEntry = existing.find((e) => e.recipeName === entry.recipeName);
  if (existingEntry) {
    existingEntry.quantity += entry.quantity;
  } else {
    existing.push(entry);
  }
  map.set(itemName, existing);
};

export const buildPinnedIngredientMap = (
  pinnedRecipes: string[],
  pinnedReforgeItems: PinnedReforgeItem[],
  gameFlags: Record<string, number> = {},
): PinnedIngredientMap => {
  const map: PinnedIngredientMap = new Map();

  // Add recipe ingredients
  for (const recipeName of pinnedRecipes) {
    const recipe = itemMap[recipeName] as RecipeItem | undefined;
    if (!recipe || !recipe.ingredients) continue;
    // Apply onModifyRecipeIngredients hook to allow mods to modify recipe ingredients
    const modifiedRecipe = applyRecipeIngredientsHook(recipe, gameFlags);
    const recipeDisplayName: Translatable = modifiedRecipe.displayName ?? recipeName;
    for (const ingredient of modifiedRecipe.ingredients) {
      addEntry(map, ingredient.item.name, {
        recipeName,
        recipeDisplayName,
        quantity: ingredient.quantity,
      });
    }
  }

  // Add pinned reforge item materials
  for (const pinnedItem of pinnedReforgeItems) {
    const baseItem = itemMap[pinnedItem.itemName];
    if (!baseItem || !baseItem.realm || baseItem.realm === 'any') continue;
    const displayLabel: Translatable =
      pinnedItem.mode === 'upgrade'
        ? `${baseItem.displayName ?? baseItem.name} (Upgrade)`
        : `${baseItem.displayName ?? baseItem.name} (Reforge)`;

    const baseFullItem = getFullItem({
      name: pinnedItem.itemName,
      harmonyAugment: pinnedItem.harmony
        ? { type: pinnedItem.harmony, quality: pinnedItem.quality }
        : undefined,
      stacks: 1,
    });

    let costItems;
    if (pinnedItem.mode === 'upgrade') {
      const defaultResult = buildUpgradeResultItem(baseFullItem) ?? baseFullItem;
      ({ costItems } = deriveUpgradeRequirements(baseFullItem, defaultResult, gameFlags));
    } else {
      const defaultResult = buildReforgeResultItem(baseFullItem);
      ({ costItems } = deriveReforgeRequirements(baseFullItem, defaultResult, gameFlags));
    }

    const recipeName =
      pinnedItem.mode === 'upgrade'
        ? `${pinnedItem.itemName}_upgrade_${pinnedItem.harmony ?? ''}_${pinnedItem.quality}`
        : `${pinnedItem.itemName}_reforge_${pinnedItem.harmony ?? ''}_${pinnedItem.quality}`;

    for (const cost of costItems) {
      const count = cost.stacks ?? 0;
      if (count === 0) continue;
      addEntry(map, cost.name, { recipeName, recipeDisplayName: displayLabel, quantity: count });
    }
  }

  return map;
};
