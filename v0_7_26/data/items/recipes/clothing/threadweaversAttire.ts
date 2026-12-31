import { RecipeItem } from '../../../../types/item';

import icon from '../../../../assets/item/recipe/clothingRecipe.png';
import {
  threadweaversAttire,
  threadweaversAttirePlus,
  threadweaversAttireS,
} from '../../clothing/threadweaversAttire';
import { clothingBlankMap } from '../../material/clothingBlank';
import { witheringFiber } from '../../material/witheringFiber';
import { verdantSpringFlax } from '../../material/verdantSpringFlax';
import { dualisticThreadCore } from '../../material/dualisticThreadCore';

export const threadweaversAttireRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: {
    ...threadweaversAttire,
    stacks: 1,
  },
  perfectItem: {
    ...threadweaversAttirePlus,
    stacks: 1,
  },
  sublimeItem: {
    ...threadweaversAttireS,
    stacks: 1,
  },
  ingredients: [
    { item: clothingBlankMap.pillarCreation, quantity: 1 },
    { item: dualisticThreadCore, quantity: 1 },
    { item: verdantSpringFlax, quantity: 4 },
    {
      item: witheringFiber,
      quantity: 2,
    },
  ],
  name: `${threadweaversAttire.name} Recipe`,
  description: `A recipe for an ${threadweaversAttire.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'pillarCreation',
  realmProgress: 'Late',
  difficulty: 'hard',
};
