import { RecipeItem } from '../../../../types/item';

import icon from '../../../../assets/item/recipe/materialRecipe.png';
import { firmamentSeed } from '../../material/firmamentSeed';
import { latticeRoot } from '../../material/latticeRoot';
import { marbledScale, vividScale } from '../../material/scale';

export const vividScaleRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...vividScale, stacks: 1 },
  perfectItem: { ...vividScale, stacks: 2 },
  ingredients: [
    {
      item: marbledScale,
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
  name: `${vividScale.name} Recipe`,
  description: `A recipe for ${vividScale.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'lifeFlourishing',
  realmProgress: 'Early',
  difficulty: 'medium',
};
