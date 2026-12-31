import { RecipeItem } from '../../../../types/item';

import icon from '../../../../assets/item/recipe/clothingRecipe.png';
import {
  celestialMastersRegalia,
  celestialMastersRegaliaPlus,
  celestialMastersRegaliaS,
} from '../../clothing/celestialMastersRegalia';
import { clothingBlankMap } from '../../material/clothingBlank';
import { witheringFiber } from '../../material/witheringFiber';
import { verdantSpringFlax } from '../../material/verdantSpringFlax';
import { orichalcumIngot } from '../../material/orichalcumIngot';

export const celestialMastersRegaliaRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: {
    ...celestialMastersRegalia,
    stacks: 1,
  },
  perfectItem: {
    ...celestialMastersRegaliaPlus,
    stacks: 1,
  },
  sublimeItem: {
    ...celestialMastersRegaliaS,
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
  name: `${celestialMastersRegalia.name} Recipe`,
  description: `A recipe for an ${celestialMastersRegalia.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'pillarCreation',
  realmProgress: 'Late',
  difficulty: 'hard',
};
