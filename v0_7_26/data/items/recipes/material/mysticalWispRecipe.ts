import { RecipeItem } from '../../../../types/item';
import { mysticalEcho, mysticalWisp } from '../../material/mysticalEcho';

import recipeIcon from '../../../../assets/item/recipe/breakthroughRecipe.png';

export const mysticalWispRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...mysticalWisp, stacks: 2 },
  perfectItem: { ...mysticalWisp, stacks: 4 },
  ingredients: [
    {
      item: mysticalEcho,
      quantity: 12,
    },
  ],
  name: `${mysticalWisp.name} Recipe`,
  description: `The recipe for a ${mysticalWisp.name}.`,
  icon: recipeIcon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'pillarCreation',
  realmProgress: 'Early',
  difficulty: 'medium',
};
