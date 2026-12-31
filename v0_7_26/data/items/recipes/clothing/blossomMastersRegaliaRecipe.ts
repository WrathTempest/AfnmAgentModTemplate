import { RecipeItem } from '../../../../types/item';

import icon from '../../../../assets/item/recipe/clothingRecipe.png';
import {
  blossomMastersRegalia,
  blossomMastersRegaliaPlus,
  blossomMastersRegaliaS,
} from '../../clothing/blossomMastersRegalia';
import { clothingBlankMap } from '../../material/clothingBlank';
import { witheringFiber } from '../../material/witheringFiber';
import { verdantSpringFlax } from '../../material/verdantSpringFlax';
import { orichalcumIngot } from '../../material/orichalcumIngot';

export const blossomMastersRegaliaRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: {
    ...blossomMastersRegalia,
    stacks: 1,
  },
  perfectItem: {
    ...blossomMastersRegaliaPlus,
    stacks: 1,
  },
  sublimeItem: {
    ...blossomMastersRegaliaS,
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
  name: `${blossomMastersRegalia.name} Recipe`,
  description: `A recipe for an ${blossomMastersRegalia.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'pillarCreation',
  realmProgress: 'Late',
  difficulty: 'hard',
};
