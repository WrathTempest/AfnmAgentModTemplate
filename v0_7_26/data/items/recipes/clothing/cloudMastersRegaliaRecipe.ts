import { RecipeItem } from '../../../../types/item';

import icon from '../../../../assets/item/recipe/clothingRecipe.png';
import {
  cloudMastersRegalia,
  cloudMastersRegaliaPlus,
  cloudMastersRegaliaS,
} from '../../clothing/cloudMastersRegalia';
import { clothingBlankMap } from '../../material/clothingBlank';
import { witheringFiber } from '../../material/witheringFiber';
import { verdantSpringFlax } from '../../material/verdantSpringFlax';
import { orichalcumIngot } from '../../material/orichalcumIngot';

export const cloudMastersRegaliaRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: {
    ...cloudMastersRegalia,
    stacks: 1,
  },
  perfectItem: {
    ...cloudMastersRegaliaPlus,
    stacks: 1,
  },
  sublimeItem: {
    ...cloudMastersRegaliaS,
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
  name: `${cloudMastersRegalia.name} Recipe`,
  description: `A recipe for an ${cloudMastersRegalia.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'pillarCreation',
  realmProgress: 'Late',
  difficulty: 'hard',
};
