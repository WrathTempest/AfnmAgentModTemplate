import { RecipeItem } from '../../../../types/item';

import icon from '../../../../assets/item/recipe/clothingRecipe.png';
import { qiteraFiber } from '../../material/qiteraFiber';
import { nightshadeRobeIII, nightshadeRobePlusIII } from '../../clothing/nightshadeRobe';
import { clothingBlankMap } from '../../material/clothingBlank';
import { fallenStarshard } from '../../material/fallenStarshard';

export const nightshadeRobeIIIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: {
    ...nightshadeRobeIII,
    stacks: 1,
  },
  perfectItem: {
    ...nightshadeRobePlusIII,
    stacks: 1,
  },
  ingredients: [
    { item: clothingBlankMap.qiCondensation, quantity: 1 },
    { item: qiteraFiber, quantity: 5 },
    { item: fallenStarshard, quantity: 1 },
  ],
  name: `${nightshadeRobeIII.name} Recipe`,
  description: `A recipe for a ${nightshadeRobeIII.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'qiCondensation',
  realmProgress: 'Late',
  difficulty: 'hard',
};

export const nightshadeRobeRecipes = [nightshadeRobeIIIRecipe];
