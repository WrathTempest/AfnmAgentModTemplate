import Prando from 'prando';
import { auctionItemPool } from '../../data/auction/itemPool';
import { characterMap } from '../../data/characters/characters';
import { recipes } from '../../data/items/recipes/recipes';
import { researchableMap } from '../../data/items/researchable';
import { locations } from '../../data/locations/locations';
import type { RecipeItem } from '../../types/item';
import type { SectDisciple } from '../../types/sect';

let purchasedItems: Set<string> | undefined;

/** Includes both recipe scrolls and finished items listed for purchase. */
export function getPurchasedGuidanceItems(): Set<string> {
  if (purchasedItems) return purchasedItems;
  const names = new Set<string>();
  for (const location of locations) {
    for (const building of location.buildings ?? []) {
      if (building.kind === 'recipe') {
        Object.values(building.recipePool)
          .flat()
          .forEach((name) => names.add(name));
      } else if (building.kind === 'favourExchange' || building.kind === 'market') {
        [
          ...Object.values(building.itemPool).flat(),
          ...Object.values(building.reputationPool ?? {}).flat(),
        ].forEach((item) => names.add(item.name));
      }
    }
  }
  Object.values(auctionItemPool)
    .flat()
    .forEach(({ item }) => names.add(item.name));
  for (const character of Object.values(characterMap)) {
    for (const definition of character.definitions) {
      if (definition.kind === 'enemy') continue;
      for (const shop of definition.shopInteraction ?? []) {
        Object.values(shop.stock)
          .flat()
          .forEach((item) => names.add(item.name));
      }
    }
  }
  purchasedItems = names;
  return names;
}

/** At most one research-only recipe, stable for this disciple and realm. */
export function getGuidanceRecipes(disciple: SectDisciple, includeMount: boolean): RecipeItem[] {
  const purchased = getPurchasedGuidanceItems();
  const eligible = recipes.filter((recipe) => {
    const item = recipe.sublimeItem ?? recipe.perfectItem;
    return (
      item.realm === disciple.realm &&
      ['clothing', 'talisman', 'artefact', ...(includeMount ? ['mount'] : [])].includes(item.kind)
    );
  });
  const researchNames = new Set(
    Object.values(researchableMap)
      .flat()
      .map((recipe) => recipe.name),
  );
  const research = eligible.filter(
    (recipe) => !purchased.has(recipe.name) && researchNames.has(recipe.name),
  );
  const rng = new Prando(`guidance-research:${disciple.id}:${disciple.realm}`);
  const sampled = research.length ? research[rng.nextInt(0, research.length - 1)] : undefined;
  return eligible.filter((recipe) => purchased.has(recipe.name) || recipe === sampled);
}
