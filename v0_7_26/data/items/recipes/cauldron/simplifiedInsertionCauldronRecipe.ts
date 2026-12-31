import { RecipeItem } from '../../../../types/item';

import icon from '../../../../assets/item/recipe/clothingRecipe.png';
import {
  simplifiedInsertionCauldronMap,
  simplifiedInsertionCauldronPlusMap,
  simplifiedInsertionCauldronSMap,
} from '../../cauldron/simplifiedInsertionCauldron';
import { bloodIron, coldIron } from '../../material/iron';
import { hardScale, marbledScale, smallScale } from '../../material/scale';
import { hardBone, marbledBone, smallBone } from '../../material/bone';
import {
  crushingEssenceCrystal,
  pressureEssenceCrystal,
  voidEssenceCrystal,
} from '../../material/pressureEssenceCrystal';
import { vividBoneEssence, vividScaleEssence } from '../../material/refinedMonsterParts';

export const simplifiedInsertionCauldronIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: {
    ...simplifiedInsertionCauldronMap.bodyForging,
    stacks: 1,
  },
  perfectItem: {
    ...simplifiedInsertionCauldronPlusMap.bodyForging,
    stacks: 1,
  },
  ingredients: [
    { item: coldIron, quantity: 3 },
    { item: smallBone, quantity: 3 },
    { item: smallScale, quantity: 3 },
  ],
  name: `${simplifiedInsertionCauldronMap.bodyForging.name} Recipe`,
  description: `A recipe for an ${simplifiedInsertionCauldronMap.bodyForging.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'bodyForging',
  realmProgress: 'Late',
  difficulty: 'hard',
};

export const simplifiedInsertionCauldronIIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: {
    ...simplifiedInsertionCauldronMap.meridianOpening,
    stacks: 1,
  },
  perfectItem: {
    ...simplifiedInsertionCauldronPlusMap.meridianOpening,
    stacks: 1,
  },
  ingredients: [
    { item: coldIron, quantity: 9 },
    { item: smallBone, quantity: 9 },
    { item: smallScale, quantity: 9 },
  ],
  name: `${simplifiedInsertionCauldronMap.meridianOpening.name} Recipe`,
  description: `A recipe for an ${simplifiedInsertionCauldronMap.meridianOpening.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'meridianOpening',
  realmProgress: 'Late',
  difficulty: 'hard',
};

export const simplifiedInsertionCauldronIIIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: {
    ...simplifiedInsertionCauldronMap.qiCondensation,
    stacks: 1,
  },
  perfectItem: {
    ...simplifiedInsertionCauldronPlusMap.qiCondensation,
    stacks: 1,
  },
  ingredients: [
    { item: bloodIron, quantity: 3 },
    { item: hardBone, quantity: 3 },
    { item: hardScale, quantity: 3 },
  ],
  name: `${simplifiedInsertionCauldronMap.qiCondensation.name} Recipe`,
  description: `A recipe for an ${simplifiedInsertionCauldronMap.qiCondensation.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'qiCondensation',
  realmProgress: 'Late',
  difficulty: 'hard',
};

export const simplifiedInsertionCauldronIVRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: {
    ...simplifiedInsertionCauldronMap.coreFormation,
    stacks: 1,
  },
  perfectItem: {
    ...simplifiedInsertionCauldronPlusMap.coreFormation,
    stacks: 1,
  },
  sublimeItem: {
    ...simplifiedInsertionCauldronSMap.coreFormation,
    stacks: 1,
  },
  ingredients: [
    { item: pressureEssenceCrystal, quantity: 3 },
    { item: hardBone, quantity: 9 },
    { item: hardScale, quantity: 9 },
  ],
  name: `${simplifiedInsertionCauldronMap.coreFormation.name} Recipe`,
  description: `A recipe for an ${simplifiedInsertionCauldronMap.coreFormation.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'coreFormation',
  realmProgress: 'Late',
  difficulty: 'hard',
};

export const simplifiedInsertionCauldronVRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: {
    ...simplifiedInsertionCauldronMap.pillarCreation,
    stacks: 1,
  },
  perfectItem: {
    ...simplifiedInsertionCauldronPlusMap.pillarCreation,
    stacks: 1,
  },
  sublimeItem: {
    ...simplifiedInsertionCauldronSMap.pillarCreation,
    stacks: 1,
  },
  ingredients: [
    { item: crushingEssenceCrystal, quantity: 3 },
    { item: marbledBone, quantity: 3 },
    { item: marbledScale, quantity: 3 },
  ],
  name: `${simplifiedInsertionCauldronMap.pillarCreation.name} Recipe`,
  description: `A recipe for an ${simplifiedInsertionCauldronMap.pillarCreation.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'pillarCreation',
  realmProgress: 'Late',
  difficulty: 'hard',
};

export const simplifiedInsertionCauldronVIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: {
    ...simplifiedInsertionCauldronMap.lifeFlourishing,
    stacks: 1,
  },
  perfectItem: {
    ...simplifiedInsertionCauldronPlusMap.lifeFlourishing,
    stacks: 1,
  },
  sublimeItem: {
    ...simplifiedInsertionCauldronSMap.lifeFlourishing,
    stacks: 1,
  },
  ingredients: [
    { item: voidEssenceCrystal, quantity: 3 },
    { item: vividBoneEssence, quantity: 3 },
    { item: vividScaleEssence, quantity: 3 },
  ],
  name: `${simplifiedInsertionCauldronMap.lifeFlourishing.name} Recipe`,
  description: `A recipe for an ${simplifiedInsertionCauldronMap.lifeFlourishing.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'lifeFlourishing',
  realmProgress: 'Late',
  difficulty: 'hard',
};

export const simplifiedInsertionCauldronRecipes = [
  simplifiedInsertionCauldronIRecipe,
  simplifiedInsertionCauldronIIRecipe,
  simplifiedInsertionCauldronIIIRecipe,
  simplifiedInsertionCauldronIVRecipe,
  simplifiedInsertionCauldronVRecipe,
  simplifiedInsertionCauldronVIRecipe,
];
