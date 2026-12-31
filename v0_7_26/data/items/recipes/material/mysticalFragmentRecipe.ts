import { RecipeItem } from '../../../../types';

import recipeIcon from '../../../../assets/item/recipe/breakthroughRecipe.png';
import { mysticalFragment, mysticalWisp } from '../../material/mysticalEcho';
import { vividBoneEssence } from '../../material/refinedMonsterParts';

export const mysticalFragmentRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...mysticalFragment, stacks: 2 },
  perfectItem: { ...mysticalFragment, stacks: 4 },
  ingredients: [
    {
      item: mysticalWisp,
      quantity: 12,
    },
    {
      item: vividBoneEssence,
      quantity: 1,
    },
  ],
  name: `${mysticalFragment.name} Recipe`,
  description: `The recipe for a ${mysticalFragment.name}.`,
  icon: recipeIcon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'lifeFlourishing',
  realmProgress: 'Early',
  difficulty: 'medium',
};
