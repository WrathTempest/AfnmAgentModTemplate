import { RecipeItem } from '../../../../types/item';

import icon from '../../../../assets/item/recipe/materialRecipe.png';
import { marbledBone, vividBone } from '../../material/bone';
import { firmamentSeed } from '../../material/firmamentSeed';
import { latticeRoot } from '../../material/latticeRoot';

export const vividBoneRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...vividBone, stacks: 1 },
  perfectItem: { ...vividBone, stacks: 2 },
  ingredients: [
    {
      item: marbledBone,
      quantity: 3,
    },
    {
      item: latticeRoot,
      quantity: 2,
    },
    {
      item: firmamentSeed,
      quantity: 1,
    },
  ],
  name: `${vividBone.name} Recipe`,
  description: `A recipe for ${vividBone.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'lifeFlourishing',
  realmProgress: 'Early',
  difficulty: 'medium',
};
