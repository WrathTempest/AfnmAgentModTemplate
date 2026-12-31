import { CharacterEncounter } from '../../../../types/character';
import { ItemKind, RecipeItem } from '../../../../types/item';
import { Realm, realms } from '../../../../types/realm';
import { auctionItemPool } from '../../../auction/itemPool';
import { sectRecipeHall } from '../../../locations/sect/sectRecipeHall';
import { azuritePuppetRecipe } from '../../../items/recipes/artefact/azuritePuppetRecipe';
import { researchableMap } from '../../../items/researchable';
import { recipes } from '../../../items/recipes/recipes';
import { createCraftingRequestEncounter } from './createCraftingRequestEncounter';
import { hufuShan } from '../../hufuShan';

const specialResearchRecipeNames = new Set<string>([azuritePuppetRecipe.name]);
const validRecipeKinds = new Set<ItemKind>([
  'clothing',
  'artefact',
  'talisman',
  'mount',
  'material',
  'cauldron',
  'device',
]);

const discoverableRecipeNames = (() => {
  const names = new Set<string>();

  Object.values(sectRecipeHall.recipePool).forEach((pool) =>
    pool.forEach((name) => names.add(name)),
  );
  Object.values(auctionItemPool).forEach((pool) =>
    pool.forEach((entry) => {
      if (entry.item.kind === 'recipe') {
        names.add(entry.item.name);
      }
    }),
  );
  Object.values(researchableMap).forEach((researchRecipes) =>
    researchRecipes.forEach((recipe) => names.add(recipe.name)),
  );

  const relDef = hufuShan.definitions[0];
  if (relDef.kind === 'neutral') {
    const shopInteraction = relDef.shopInteraction?.[0];
    for (const realm of realms) {
      const realmStock = shopInteraction?.stock[realm];
      realmStock?.forEach((entry) => {
        if (entry.kind === 'recipe') {
          names.add(entry.name);
        }
      });
    }
  }

  return names;
})();

const isValidPiLipRequestRecipe = (recipe: RecipeItem, realm: Realm): boolean =>
  recipe.realm === realm &&
  validRecipeKinds.has(recipe.baseItem.kind) &&
  discoverableRecipeNames.has(recipe.name) &&
  !specialResearchRecipeNames.has(recipe.name) &&
  !recipe.hideFromCompendium;

export const createRealmCraftingRequestEncounters = (realm: Realm): CharacterEncounter[] =>
  recipes
    .filter((recipe) => isValidPiLipRequestRecipe(recipe, realm))
    .map((recipe) => createCraftingRequestEncounter(recipe));
