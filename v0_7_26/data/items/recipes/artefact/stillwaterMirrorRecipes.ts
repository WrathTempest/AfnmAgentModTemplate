import { RecipeItem } from '../../../../types/item';
import { Realm } from '../../../../types/realm';

import icon from '../../../../assets/item/recipe/artefactRecipe.png';
import {
  stillwaterMirrorMap,
  stillwaterMirrorPlusMap,
  stillwaterMirrorSMap,
} from '../../artefacts/stillwaterMirror';
import { artefactBlankMap } from '../../material/artefactBlank';
import { spiritCoreMap } from '../../material/spiritCore';

/* The arena gives the mirror and the means to make more of them, which is the point of winning a
 * bracket rather than buying one: nobody sells these. */

const craftRealms: Realm[] = ['qiCondensation', 'coreFormation'];

const makeRecipe = (realm: Realm): RecipeItem => {
  const base = stillwaterMirrorMap[realm]!;
  // Only the Core Formation mirror can be pushed to the Sublime tier.
  const sublime = stillwaterMirrorSMap[realm];
  return {
    kind: 'recipe',
    baseItem: base,
    perfectItem: stillwaterMirrorPlusMap[realm]!,
    ...(sublime ? { sublimeItem: sublime } : {}),
    ingredients: [
      { item: spiritCoreMap[realm], quantity: 2 },
      { item: artefactBlankMap[realm], quantity: 1 },
    ],
    name: `${base.name} Recipe`,
    description: `A recipe for a ${base.name}.`,
    icon,
    stacks: 1,
    rarity: base.rarity,
    realm,
    realmProgress: 'Middle',
    difficulty: 'hard',
  };
};

export const stillwaterMirrorRecipes: RecipeItem[] = craftRealms.map(makeRecipe);

/** The mirror recipe a bracket of this realm pays out. */
export const stillwaterMirrorRecipeMap: Partial<Record<Realm, RecipeItem>> =
  stillwaterMirrorRecipes.reduce<Partial<Record<Realm, RecipeItem>>>((map, recipe) => {
    map[recipe.realm] = recipe;
    return map;
  }, {});
