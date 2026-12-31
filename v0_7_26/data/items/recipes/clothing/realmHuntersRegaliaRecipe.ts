import { RecipeItem } from '../../../../types/item';

import icon from '../../../../assets/item/recipe/clothingRecipe.png';
import { armourBlankMap } from '../../material/armourBlank';
import {
  realmHuntersRegaliaIII,
  realmHuntersRegaliaIV,
  realmHuntersRegaliaPlusIII,
  realmHuntersRegaliaPlusIV,
  realmHuntersRegaliaPlusV,
  realmHuntersRegaliaSIV,
  realmHuntersRegaliaSV,
  realmHuntersRegaliaV,
} from '../../clothing/realmHuntersRegalia';
import { realmbreakerCoreMap } from '../../material/realmbreakerCore';
import { hardScale, marbledScale } from '../../material/scale';
import { hardBone, marbledBone } from '../../material/bone';

export const realmHuntersRegaliaIIIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: realmHuntersRegaliaIII,
  perfectItem: realmHuntersRegaliaPlusIII,
  ingredients: [
    { item: armourBlankMap.qiCondensation, quantity: 1 },
    { item: realmbreakerCoreMap.qiCondensation, quantity: 1 },
    { item: hardScale, quantity: 20 },
    { item: hardBone, quantity: 5 },
  ],
  name: `${realmHuntersRegaliaIII.name} Recipe`,
  description: `A recipe for an ${realmHuntersRegaliaIII.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'qiCondensation',
  realmProgress: 'Late',
  difficulty: 'hard',
};

export const realmHuntersRegaliaIVRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: realmHuntersRegaliaIV,
  perfectItem: realmHuntersRegaliaPlusIV,
  sublimeItem: realmHuntersRegaliaSIV,
  ingredients: [
    { item: armourBlankMap.coreFormation, quantity: 1 },
    { item: realmbreakerCoreMap.coreFormation, quantity: 1 },
    { item: hardScale, quantity: 40 },
    { item: hardBone, quantity: 40 },
  ],
  name: `${realmHuntersRegaliaIV.name} Recipe`,
  description: `A recipe for an ${realmHuntersRegaliaIV.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'coreFormation',
  realmProgress: 'Late',
  difficulty: 'hard',
};

export const realmHuntersRegaliaVRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: realmHuntersRegaliaV,
  perfectItem: realmHuntersRegaliaPlusV,
  sublimeItem: realmHuntersRegaliaSV,
  ingredients: [
    { item: armourBlankMap.pillarCreation, quantity: 1 },
    { item: realmbreakerCoreMap.pillarCreation, quantity: 1 },
    { item: marbledScale, quantity: 40 },
    { item: marbledBone, quantity: 40 },
  ],
  name: `${realmHuntersRegaliaV.name} Recipe`,
  description: `A recipe for an ${realmHuntersRegaliaV.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'pillarCreation',
  realmProgress: 'Late',
  difficulty: 'veryhard',
};

export const realmHuntersRegaliaRecipes = [
  realmHuntersRegaliaIIIRecipe,
  realmHuntersRegaliaIVRecipe,
  realmHuntersRegaliaVRecipe,
];
