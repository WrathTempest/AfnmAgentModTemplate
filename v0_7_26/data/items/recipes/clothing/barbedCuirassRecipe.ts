import { RecipeItem } from '../../../../types/item';

import icon from '../../../../assets/item/recipe/clothingRecipe.png';
import { barbedCuirassIII, barbedCuirassPlusIII } from '../../clothing/barbedCuirass';
import { armourBlankMap } from '../../material/armourBlank';
import { bloodIron } from '../../material/iron';
import { congealedBloodDrop } from '../../material/congealedBloodDrop';

export const barbedCuirassIIIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: {
    ...barbedCuirassIII,
    stacks: 1,
  },
  perfectItem: {
    ...barbedCuirassPlusIII,
    stacks: 1,
  },
  ingredients: [
    { item: armourBlankMap.qiCondensation, quantity: 1 },
    { item: bloodIron, quantity: 10 },
    { item: congealedBloodDrop, quantity: 2 },
  ],
  name: `${barbedCuirassIII.name} Recipe`,
  description: `A recipe for a ${barbedCuirassIII.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'qiCondensation',
  realmProgress: 'Late',
  difficulty: 'hard',
};

export const barbedCuirassRecipes = [barbedCuirassIIIRecipe];
