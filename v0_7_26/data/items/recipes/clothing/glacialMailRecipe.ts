import { RecipeItem } from '../../../../types/item';

import icon from '../../../../assets/item/recipe/clothingRecipe.png';
import { glacialMail, glacialMailPlus, glacialMailS } from '../../clothing/glacialMail';
import { witheringFiber } from '../../material/witheringFiber';
import { orichalcumIngot } from '../../material/orichalcumIngot';
import { armourBlankMap } from '../../material/armourBlank';
import { whisperfrost } from '../../material/whisperfrost';

export const glacialMailRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: {
    ...glacialMail,
    stacks: 1,
  },
  perfectItem: {
    ...glacialMailPlus,
    stacks: 1,
  },
  sublimeItem: {
    ...glacialMailS,
    stacks: 1,
  },
  ingredients: [
    { item: armourBlankMap.pillarCreation, quantity: 1 },
    { item: whisperfrost, quantity: 1 },
    { item: witheringFiber, quantity: 3 },
    {
      item: orichalcumIngot,
      quantity: 2,
    },
  ],
  name: `${glacialMail.name} Recipe`,
  description: `A recipe for an ${glacialMail.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'pillarCreation',
  realmProgress: 'Late',
  difficulty: 'hard',
};
