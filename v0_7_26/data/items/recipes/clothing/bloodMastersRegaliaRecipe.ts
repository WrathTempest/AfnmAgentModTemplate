import { RecipeItem } from '../../../../types/item';

import icon from '../../../../assets/item/recipe/clothingRecipe.png';
import {
  bloodMastersRegalia,
  bloodMastersRegaliaPlus,
  bloodMastersRegaliaS,
} from '../../clothing/bloodMastersRegalia';
import { clothingBlankMap } from '../../material/clothingBlank';
import { witheringFiber } from '../../material/witheringFiber';
import { verdantSpringFlax } from '../../material/verdantSpringFlax';
import { orichalcumIngot } from '../../material/orichalcumIngot';

export const bloodMastersRegaliaRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: {
    ...bloodMastersRegalia,
    stacks: 1,
  },
  perfectItem: {
    ...bloodMastersRegaliaPlus,
    stacks: 1,
  },
  sublimeItem: {
    ...bloodMastersRegaliaS,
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
  name: `${bloodMastersRegalia.name} Recipe`,
  description: `A recipe for an ${bloodMastersRegalia.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'pillarCreation',
  realmProgress: 'Late',
  difficulty: 'hard',
};
