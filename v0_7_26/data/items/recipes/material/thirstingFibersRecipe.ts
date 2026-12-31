import { RecipeItem } from '../../../../types/item';
import { nebulaFern } from '../../material/nebulaFern';
import { soulvine } from '../../material/soulvine';
import { thirstingFibers } from '../../material/thirstingFibers';

import icon from '../../../../assets/item/recipe/materialRecipe.png';

export const thirstingFibersRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: {
    ...thirstingFibers,
    stacks: 3,
  },
  perfectItem: {
    ...thirstingFibers,
    stacks: 5,
  },
  ingredients: [
    {
      item: nebulaFern,
      quantity: 3,
    },
    {
      item: soulvine,
      quantity: 3,
    },
  ],
  name: 'Thirsting Fibers Recipe',
  description: 'A recipe for Thirsting Fibers',
  icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'coreFormation',
  realmProgress: 'Middle',
  difficulty: 'medium',
};
