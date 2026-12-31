import { RecipeItem } from '../../../../types/item';

import icon from '../../../../assets/item/recipe/clothingRecipe.png';
import { petalGownIII, petalGownPlusIII } from '../../clothing/petalGown';
import { clothingBlankMap } from '../../material/clothingBlank';
import { etheriteEssence } from '../../material/etheriteEssence';
import { qiteraFiber } from '../../material/qiteraFiber';

export const petalGownIIIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: {
    ...petalGownIII,
    stacks: 1,
  },
  perfectItem: {
    ...petalGownPlusIII,
    stacks: 1,
  },
  ingredients: [
    { item: clothingBlankMap.qiCondensation, quantity: 1 },
    { item: qiteraFiber, quantity: 5 },
    { item: etheriteEssence, quantity: 1 },
  ],
  name: `${petalGownIII.name} Recipe`,
  description: `A recipe for a ${petalGownIII.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'qiCondensation',
  realmProgress: 'Late',
  difficulty: 'hard',
};

export const petalGownRecipes = [petalGownIIIRecipe];
