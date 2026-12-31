import { RecipeItem } from '../../../../types/item';

import icon from '../../../../assets/item/recipe/materialRecipe.png';
import { marbledClaw, vividClaw } from '../../material/claw';
import { firmamentSeed } from '../../material/firmamentSeed';
import { latticeRoot } from '../../material/latticeRoot';

export const vividClawRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...vividClaw, stacks: 1 },
  perfectItem: { ...vividClaw, stacks: 2 },
  ingredients: [
    {
      item: marbledClaw,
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
  name: `${vividClaw.name} Recipe`,
  description: `A recipe for ${vividClaw.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'lifeFlourishing',
  realmProgress: 'Early',
  difficulty: 'medium',
};
