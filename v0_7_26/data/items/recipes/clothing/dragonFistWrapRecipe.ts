import { RecipeItem } from '../../../../types/item';

import icon from '../../../../assets/item/recipe/clothingRecipe.png';
import { dragonFistWrapIII, dragonFistWrapPlusIII } from '../../clothing/dragonFistWrap';
import { clothingBlankMap } from '../../material/clothingBlank';
import { dragoneyeGold } from '../../material/gold';
import { qiteraFiber } from '../../material/qiteraFiber';

export const dragonFistWrapIIIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: {
    ...dragonFistWrapIII,
    stacks: 1,
  },
  perfectItem: {
    ...dragonFistWrapPlusIII,
    stacks: 1,
  },
  ingredients: [
    { item: clothingBlankMap.qiCondensation, quantity: 1 },
    { item: dragoneyeGold, quantity: 3 },
    { item: qiteraFiber, quantity: 4 },
  ],
  name: `${dragonFistWrapIII.name} Recipe`,
  description: `A recipe for a ${dragonFistWrapIII.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'qiCondensation',
  realmProgress: 'Late',
  difficulty: 'hard',
};

export const dragonFistWrapRecipes = [dragonFistWrapIIIRecipe];
