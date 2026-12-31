import { RecipeItem } from '../../../../types/item';

import icon from '../../../../assets/item/recipe/clothingRecipe.png';
import {
  volatileSynthesisRobes,
  volatileSynthesisRobesPlus,
  volatileSynthesisRobesS,
} from '../../clothing/volatileSynthesisRobes';
import { clothingBlankMap } from '../../material/clothingBlank';
import { shadowedViridium } from '../../material/shadowedViridium';
import { marbledFur } from '../../material/fur';
import { witheringFiber } from '../../material/witheringFiber';

export const volatileSynthesisRobesRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: {
    ...volatileSynthesisRobes,
    stacks: 1,
  },
  perfectItem: {
    ...volatileSynthesisRobesPlus,
    stacks: 1,
  },
  sublimeItem: {
    ...volatileSynthesisRobesS,
    stacks: 1,
  },
  ingredients: [
    { item: clothingBlankMap.pillarCreation, quantity: 1 },
    { item: marbledFur, quantity: 5 },
    { item: witheringFiber, quantity: 3 },
    { item: shadowedViridium, quantity: 3 },
  ],
  name: `${volatileSynthesisRobes.name} Recipe`,
  description: `A recipe for ${volatileSynthesisRobes.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'pillarCreation',
  realmProgress: 'Late',
  difficulty: 'hard',
};
