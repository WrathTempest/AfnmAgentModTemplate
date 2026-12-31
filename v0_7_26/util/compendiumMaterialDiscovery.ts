import { itemMap } from '../data/items/items';
import { spiritCoreMap } from '../data/items/material/spiritCore';
import { upgradeJades } from '../data/items/upgradeJade';
import type { InventoryState } from '../types/reduxState';
import { realms, type Realm } from '../types/realm';
import { applyRecipeIngredientsHook } from './deriveRecipeDifficulty';

/** The materials visible in the Compendium before its display-only filters. */
export const getCompendiumMaterialNames = (
  inventory: Pick<InventoryState, 'items' | 'recipes'>,
  playerRealm: Realm,
  flags: Record<string, number>,
): ReadonlySet<string> => {
  const discovered = new Set<string>();
  const playerRealmIndex = realms.indexOf(playerRealm);

  for (const jade of upgradeJades) {
    if (jade.realm !== 'any' && realms.indexOf(jade.realm) <= playerRealmIndex) {
      discovered.add(jade.name);
    }
  }

  for (const knownRecipe of inventory.recipes) {
    const recipe = itemMap[knownRecipe.name];
    if (!recipe || recipe.kind !== 'recipe' || recipe.hideFromCompendium) continue;
    const ingredients = applyRecipeIngredientsHook(recipe, flags).ingredients;
    if (!Array.isArray(ingredients)) continue;
    for (const ingredient of ingredients) {
      discovered.add(ingredient.item.name);
    }
  }

  for (const held of inventory.items) {
    if (itemMap[held.name]?.kind === 'material') discovered.add(held.name);
  }

  for (let index = 1; index <= playerRealmIndex; index += 1) {
    discovered.add(spiritCoreMap[realms[index]].name);
  }

  return discovered;
};
