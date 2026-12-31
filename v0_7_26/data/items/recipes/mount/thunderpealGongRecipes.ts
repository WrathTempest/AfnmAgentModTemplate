import { RecipeItem } from '../../../../types/item';
import { Realm } from '../../../../types/realm';

import icon from '../../../../assets/item/recipe/artefactRecipe.png';
import {
  thunderpealGongMap,
  thunderpealGongPlusMap,
  thunderpealGongSMap,
} from '../../mount/thunderpealGong';
import { artefactBlankMap } from '../../material/artefactBlank';
import { spiritCoreMap } from '../../material/spiritCore';

/* The arena hands the champion the gong and the means to cast another, the same way it hands over
 * the mirror and its recipe: nobody sells either. */

const craftRealms: Realm[] = ['qiCondensation', 'coreFormation'];

const makeRecipe = (realm: Realm): RecipeItem => {
  const base = thunderpealGongMap[realm]!;
  // Only the Core Formation gong can be pushed to the Sublime tier.
  const sublime = thunderpealGongSMap[realm];
  return {
    kind: 'recipe',
    baseItem: { ...base },
    perfectItem: { ...thunderpealGongPlusMap[realm]! },
    ...(sublime ? { sublimeItem: { ...sublime } } : {}),
    ingredients: [
      { item: spiritCoreMap[realm], quantity: 3 },
      { item: artefactBlankMap[realm], quantity: 1 },
    ],
    name: `${base.name} Recipe`,
    description: `A recipe for a ${base.name}.`,
    icon,
    stacks: 1,
    rarity: base.rarity,
    realm,
    realmProgress: 'Late',
    difficulty: 'hard',
  };
};

export const thunderpealGongRecipes: RecipeItem[] = craftRealms.map(makeRecipe);

/** The gong recipe a bracket of this realm pays out. */
export const thunderpealGongRecipeMap: Partial<Record<Realm, RecipeItem>> =
  thunderpealGongRecipes.reduce<Partial<Record<Realm, RecipeItem>>>((map, recipe) => {
    map[recipe.realm] = recipe;
    return map;
  }, {});
