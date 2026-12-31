import { RecipeItem } from '../../../../types/item';
import { deepCopper } from '../../material/copper';
import { bloodIron } from '../../material/iron';
import { pureDragonJade } from '../../material/jade';
import { talismanBlankMap } from '../../material/talismanBlank';
import {
  yinyingDelverTalismanMap,
  yinyingDelverTalismanPlusMap,
} from '../../talisman/yinyingDelverTalisman';

import icon from '../../../../assets/item/recipe/talismanRecipe.png';
import { shadowMote } from '../../material/shadowMote';
import { hardBone } from '../../material/bone';
import { moonmeldDistillation } from '../../material/moonmeldDistillation';

export const yinyingDelverTalismanIIIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: yinyingDelverTalismanMap.qiCondensation,
  perfectItem: yinyingDelverTalismanPlusMap.qiCondensation,
  ingredients: [
    { item: deepCopper, quantity: 10 },
    { item: bloodIron, quantity: 10 },
    { item: pureDragonJade, quantity: 1 },
    { item: talismanBlankMap.qiCondensation, quantity: 1 },
  ],
  name: `${yinyingDelverTalismanMap.qiCondensation.name} Recipe`,
  description: `A recipe for a ${yinyingDelverTalismanMap.qiCondensation.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'qiCondensation',
  realmProgress: 'Middle',
  difficulty: 'hard',
  valueTier: 0,
};

export const yinyingDelverTalismanIVRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: yinyingDelverTalismanMap.coreFormation,
  perfectItem: yinyingDelverTalismanPlusMap.coreFormation,
  ingredients: [
    { item: shadowMote, quantity: 10 },
    { item: moonmeldDistillation, quantity: 2 },
    { item: hardBone, quantity: 3 },
    { item: talismanBlankMap.coreFormation, quantity: 1 },
  ],
  name: `${yinyingDelverTalismanMap.coreFormation.name} Recipe`,
  description: `A recipe for a ${yinyingDelverTalismanMap.coreFormation.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'coreFormation',
  realmProgress: 'Middle',
  difficulty: 'hard',
};

export const yinyingDelverTalismanRecipes = [
  yinyingDelverTalismanIIIRecipe,
  yinyingDelverTalismanIVRecipe,
];
