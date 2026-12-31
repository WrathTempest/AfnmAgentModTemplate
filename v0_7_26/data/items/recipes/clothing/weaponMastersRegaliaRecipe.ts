import { RecipeItem } from '../../../../types/item';

import icon from '../../../../assets/item/recipe/clothingRecipe.png';
import {
  weaponMastersRegalia,
  weaponMastersRegaliaPlus,
  weaponMastersRegaliaS,
} from '../../clothing/weaponMastersRegalia';
import { clothingBlankMap } from '../../material/clothingBlank';
import { witheringFiber } from '../../material/witheringFiber';
import { verdantSpringFlax } from '../../material/verdantSpringFlax';
import { orichalcumIngot } from '../../material/orichalcumIngot';

export const weaponMastersRegaliaRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: {
    ...weaponMastersRegalia,
    stacks: 1,
  },
  perfectItem: {
    ...weaponMastersRegaliaPlus,
    stacks: 1,
  },
  sublimeItem: {
    ...weaponMastersRegaliaS,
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
  name: `${weaponMastersRegalia.name} Recipe`,
  description: `A recipe for an ${weaponMastersRegalia.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'pillarCreation',
  realmProgress: 'Late',
  difficulty: 'hard',
};
