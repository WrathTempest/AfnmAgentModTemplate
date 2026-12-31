import { RecipeItem } from '../../../../types/item';

import icon from '../../../../assets/item/recipe/clothingRecipe.png';
import { shadowCoreMap } from '../../material/shadowCore';
import { yinyingGlobule } from '../../material/yinyingGlobule';
import {
  shadowFuryTalisman,
  shadowFuryTalismanPlus,
  shadowFuryTalismanS,
} from '../../talisman/shadowFuryTalisman';
import { talismanBlankMap } from '../../material/talismanBlank';
import { zongshiIngot } from '../../material/zongshiIngot';

export const shadowFuryTalismanRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: {
    ...shadowFuryTalisman,
    stacks: 1,
  },
  perfectItem: {
    ...shadowFuryTalismanPlus,
    stacks: 1,
  },
  sublimeItem: {
    ...shadowFuryTalismanS,
    stacks: 1,
  },
  ingredients: [
    { item: talismanBlankMap.coreFormation, quantity: 1 },
    { item: zongshiIngot, quantity: 4 },
    { item: yinyingGlobule, quantity: 3 },
    { item: shadowCoreMap.coreFormation, quantity: 1 },
  ],
  name: `${shadowFuryTalisman.name} Recipe`,
  description: `A recipe for a ${shadowFuryTalisman.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'coreFormation',
  realmProgress: 'Late',
  difficulty: 'hard',
};
