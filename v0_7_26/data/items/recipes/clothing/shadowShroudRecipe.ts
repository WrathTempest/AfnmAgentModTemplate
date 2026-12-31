import { RecipeItem } from '../../../../types/item';

import icon from '../../../../assets/item/recipe/clothingRecipe.png';
import { shadowCoreMap } from '../../material/shadowCore';
import { shadowShroud, shadowShroudPlus, shadowShroudS } from '../../clothing/shadowShroud';
import { clothingBlankMap } from '../../material/clothingBlank';
import { thirstingFibers } from '../../material/thirstingFibers';
import { yinyingGlobule } from '../../material/yinyingGlobule';

export const shadowShroudRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: {
    ...shadowShroud,
    stacks: 1,
  },
  perfectItem: {
    ...shadowShroudPlus,
    stacks: 1,
  },
  sublimeItem: {
    ...shadowShroudS,
    stacks: 1,
  },
  ingredients: [
    { item: clothingBlankMap.coreFormation, quantity: 1 },
    { item: thirstingFibers, quantity: 9 },
    { item: yinyingGlobule, quantity: 3 },
    { item: shadowCoreMap.coreFormation, quantity: 1 },
  ],
  name: `${shadowShroud.name} Recipe`,
  description: `A recipe for a ${shadowShroud.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'coreFormation',
  realmProgress: 'Late',
  difficulty: 'hard',
};
