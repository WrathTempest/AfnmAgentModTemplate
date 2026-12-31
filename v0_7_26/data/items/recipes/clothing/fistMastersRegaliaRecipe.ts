import { RecipeItem } from '../../../../types/item';

import icon from '../../../../assets/item/recipe/clothingRecipe.png';
import {
  fistMastersRegalia,
  fistMastersRegaliaPlus,
  fistMastersRegaliaS,
} from '../../clothing/fistMastersRegalia';
import { clothingBlankMap } from '../../material/clothingBlank';
import { witheringFiber } from '../../material/witheringFiber';
import { verdantSpringFlax } from '../../material/verdantSpringFlax';
import { orichalcumIngot } from '../../material/orichalcumIngot';

export const fistMastersRegaliaRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: {
    ...fistMastersRegalia,
    stacks: 1,
  },
  perfectItem: {
    ...fistMastersRegaliaPlus,
    stacks: 1,
  },
  sublimeItem: {
    ...fistMastersRegaliaS,
    stacks: 1,
  },
  ingredients: [
    { item: clothingBlankMap.pillarCreation, quantity: 1 },
    { item: witheringFiber, quantity: 3 },
    { item: verdantSpringFlax, quantity: 6 },
    {
      item: orichalcumIngot,
      quantity: 1,
    },
  ],
  name: `${fistMastersRegalia.name} Recipe`,
  description: `A recipe for an ${fistMastersRegalia.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'pillarCreation',
  realmProgress: 'Late',
  difficulty: 'hard',
};
