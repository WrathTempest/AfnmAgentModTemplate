import { RecipeItem } from '../../../../types/item';

import icon from '../../../../assets/item/recipe/materialRecipe.png';
import { firmamentSeed } from '../../material/firmamentSeed';
import { marbledFur, vividFur } from '../../material/fur';
import { latticeRoot } from '../../material/latticeRoot';

export const vividFurRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...vividFur, stacks: 1 },
  perfectItem: { ...vividFur, stacks: 2 },
  ingredients: [
    {
      item: marbledFur,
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
  name: `${vividFur.name} Recipe`,
  description: `A recipe for ${vividFur.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'lifeFlourishing',
  realmProgress: 'Early',
  difficulty: 'medium',
};
