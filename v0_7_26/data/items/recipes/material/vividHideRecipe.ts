import { RecipeItem } from '../../../../types/item';

import icon from '../../../../assets/item/recipe/materialRecipe.png';
import { firmamentSeed } from '../../material/firmamentSeed';
import { marbledHide, vividHide } from '../../material/hide';
import { latticeRoot } from '../../material/latticeRoot';

export const vividHideRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...vividHide, stacks: 1 },
  perfectItem: { ...vividHide, stacks: 2 },
  ingredients: [
    {
      item: marbledHide,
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
  name: `${vividHide.name} Recipe`,
  description: `A recipe for ${vividHide.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'lifeFlourishing',
  realmProgress: 'Early',
  difficulty: 'medium',
};
