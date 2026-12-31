import { RecipeItem } from '../../../../types/item';

import icon from '../../../../assets/item/recipe/clothingRecipe.png';
import {
  ragingQiCauldronMap,
  ragingQiCauldronPlusMap,
  ragingQiCauldronSMap,
} from '../../cauldron/ragingQiCauldron';
import { smallClaw } from '../../material/claw';
import { coldIron } from '../../material/iron';
import { flaringYangBud } from '../../material/flaringYangBud';
import { yuheHerb } from '../../material/yuheHerb';
import { jiankangDistillation } from '../../material/jiankang';
import { congealedBloodDrop } from '../../material/congealedBloodDrop';
import { trueflameOrchid } from '../../material/trueflameOrchid';
import { resonanceQuartz } from '../../material/resonanceQuartz';
import { crimsonDewFlower } from '../../material/crimsonDewFlower';
import { voidLotus } from '../../material/voidLotus';
import { shadowedViridium } from '../../material/shadowedViridium';
import { bloomingBrilliance } from '../../material/bloomingBrilliance';
import { furyDistillation } from '../../material/distillations';
import { voidEssenceCrystal } from '../../material/pressureEssenceCrystal';
import { coreZongshiIngot } from '../../material/zongshiIngot';
import { vividClawEssence } from '../../material/refinedMonsterParts';

export const ragingQiCauldronIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: {
    ...ragingQiCauldronMap.bodyForging,
    stacks: 1,
  },
  perfectItem: {
    ...ragingQiCauldronPlusMap.bodyForging,
    stacks: 1,
  },
  ingredients: [
    { item: coldIron, quantity: 3 },
    { item: flaringYangBud, quantity: 3 },
    { item: smallClaw, quantity: 3 },
  ],
  name: `${ragingQiCauldronMap.bodyForging.name} Recipe`,
  description: `A recipe for an ${ragingQiCauldronMap.bodyForging.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'bodyForging',
  realmProgress: 'Late',
  difficulty: 'hard',
};

export const ragingQiCauldronIIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: {
    ...ragingQiCauldronMap.meridianOpening,
    stacks: 1,
  },
  perfectItem: {
    ...ragingQiCauldronPlusMap.meridianOpening,
    stacks: 1,
  },
  ingredients: [
    { item: coldIron, quantity: 9 },
    { item: yuheHerb, quantity: 3 },
    { item: smallClaw, quantity: 9 },
  ],
  name: `${ragingQiCauldronMap.meridianOpening.name} Recipe`,
  description: `A recipe for an ${ragingQiCauldronMap.meridianOpening.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'meridianOpening',
  realmProgress: 'Late',
  difficulty: 'hard',
};

export const ragingQiCauldronIIIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: {
    ...ragingQiCauldronMap.qiCondensation,
    stacks: 1,
  },
  perfectItem: {
    ...ragingQiCauldronPlusMap.qiCondensation,
    stacks: 1,
  },
  ingredients: [
    { item: jiankangDistillation, quantity: 3 },
    { item: congealedBloodDrop, quantity: 3 },
    { item: trueflameOrchid, quantity: 3 },
  ],
  name: `${ragingQiCauldronMap.qiCondensation.name} Recipe`,
  description: `A recipe for an ${ragingQiCauldronMap.qiCondensation.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'qiCondensation',
  realmProgress: 'Late',
  difficulty: 'hard',
};

export const ragingQiCauldronIVRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: {
    ...ragingQiCauldronMap.coreFormation,
    stacks: 1,
  },
  perfectItem: {
    ...ragingQiCauldronPlusMap.coreFormation,
    stacks: 1,
  },
  sublimeItem: {
    ...ragingQiCauldronSMap.coreFormation,
    stacks: 1,
  },
  ingredients: [
    { item: resonanceQuartz, quantity: 3 },
    { item: crimsonDewFlower, quantity: 3 },
    { item: voidLotus, quantity: 3 },
  ],
  name: `${ragingQiCauldronMap.coreFormation.name} Recipe`,
  description: `A recipe for an ${ragingQiCauldronMap.coreFormation.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'coreFormation',
  realmProgress: 'Late',
  difficulty: 'hard',
};

export const ragingQiCauldronVRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: {
    ...ragingQiCauldronMap.pillarCreation,
    stacks: 1,
  },
  perfectItem: {
    ...ragingQiCauldronPlusMap.pillarCreation,
    stacks: 1,
  },
  sublimeItem: {
    ...ragingQiCauldronSMap.pillarCreation,
    stacks: 1,
  },
  ingredients: [
    { item: shadowedViridium, quantity: 3 },
    { item: bloomingBrilliance, quantity: 3 },
    { item: furyDistillation, quantity: 3 },
  ],
  name: `${ragingQiCauldronMap.pillarCreation.name} Recipe`,
  description: `A recipe for an ${ragingQiCauldronMap.pillarCreation.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'pillarCreation',
  realmProgress: 'Late',
  difficulty: 'hard',
};

export const ragingQiCauldronVIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: {
    ...ragingQiCauldronMap.lifeFlourishing,
    stacks: 1,
  },
  perfectItem: {
    ...ragingQiCauldronPlusMap.lifeFlourishing,
    stacks: 1,
  },
  sublimeItem: {
    ...ragingQiCauldronSMap.lifeFlourishing,
    stacks: 1,
  },
  ingredients: [
    { item: voidEssenceCrystal, quantity: 3 },
    { item: coreZongshiIngot, quantity: 3 },
    { item: vividClawEssence, quantity: 5 },
  ],
  name: `${ragingQiCauldronMap.lifeFlourishing.name} Recipe`,
  description: `A recipe for an ${ragingQiCauldronMap.lifeFlourishing.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'lifeFlourishing',
  realmProgress: 'Late',
  difficulty: 'hard',
};

export const ragingQiCauldronRecipes = [
  ragingQiCauldronIRecipe,
  ragingQiCauldronIIRecipe,
  ragingQiCauldronIIIRecipe,
  ragingQiCauldronIVRecipe,
  ragingQiCauldronVRecipe,
  ragingQiCauldronVIRecipe,
];
