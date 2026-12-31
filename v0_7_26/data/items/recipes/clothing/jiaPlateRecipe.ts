import { RecipeItem } from '../../../../types/item';

import icon from '../../../../assets/item/recipe/clothingRecipe.png';
import { hardScale, marbledScale, smallScale } from '../../material/scale';
import { coldIron } from '../../material/iron';
import {
  jiaPlateI,
  jiaPlateIV,
  jiaPlatePlusI,
  jiaPlatePlusIV,
  jiaPlatePlusV,
  jiaPlatePlusVI,
  jiaPlateSV,
  jiaPlateSVI,
  jiaPlateV,
  jiaPlateVI,
} from '../../clothing/jiaPlate';
import { armourBlankMap } from '../../material/armourBlank';
import { hardBone, marbledBone } from '../../material/bone';
import { vividBoneShard, vividScaleShard } from '../../material/refinedMonsterParts';

export const jiaPlateRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: jiaPlateI,
  perfectItem: jiaPlatePlusI,
  ingredients: [
    { item: coldIron, quantity: 1 },
    { item: armourBlankMap.bodyForging, quantity: 1 },
    { item: smallScale, quantity: 3 },
  ],
  name: 'Jia Plate Recipe',
  description: 'A recipe for Jia Plate armour.',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'bodyForging',
  realmProgress: 'Late',
  difficulty: 'hard',
};

export const jiaPlateIVRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: jiaPlateIV,
  perfectItem: jiaPlatePlusIV,
  ingredients: [
    { item: hardBone, quantity: 5 },
    { item: armourBlankMap.coreFormation, quantity: 1 },
    { item: hardScale, quantity: 5 },
  ],
  name: 'Jia Plate (IV) Recipe',
  description: 'A recipe for Jia Plate (IV) armour.',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'coreFormation',
  realmProgress: 'Middle',
  difficulty: 'medium',
};

export const jiaPlateVRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: jiaPlateV,
  perfectItem: jiaPlatePlusV,
  sublimeItem: jiaPlateSV,
  ingredients: [
    { item: marbledBone, quantity: 5 },
    { item: armourBlankMap.pillarCreation, quantity: 1 },
    { item: marbledScale, quantity: 5 },
  ],
  name: 'Jia Plate (V) Recipe',
  description: 'A recipe for Jia Plate (V) armour.',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'pillarCreation',
  realmProgress: 'Middle',
  difficulty: 'medium',
};

export const jiaPlateVIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: jiaPlateVI,
  perfectItem: jiaPlatePlusVI,
  sublimeItem: jiaPlateSVI,
  ingredients: [
    { item: vividBoneShard, quantity: 5 },
    { item: armourBlankMap.lifeFlourishing, quantity: 1 },
    { item: vividScaleShard, quantity: 5 },
  ],
  name: 'Jia Plate (VI) Recipe',
  description: 'A recipe for Jia Plate (VI) armour.',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'lifeFlourishing',
  realmProgress: 'Middle',
  difficulty: 'medium',
};

export const jiaPlateRecipes = [
  jiaPlateRecipe,
  jiaPlateIVRecipe,
  jiaPlateVRecipe,
  jiaPlateVIRecipe,
];
