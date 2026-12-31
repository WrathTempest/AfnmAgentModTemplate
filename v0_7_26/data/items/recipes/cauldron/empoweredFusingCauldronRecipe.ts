import { RecipeItem } from '../../../../types/item';

import icon from '../../../../assets/item/recipe/clothingRecipe.png';
import {
  empoweredFusingCauldronMap,
  empoweredFusingCauldronPlusMap,
  empoweredFusingCauldronSMap,
} from '../../cauldron/empoweredFusingCauldron';
import { shimmeringCopperite } from '../../material/copper';
import { netherJade, pureDragonJade } from '../../material/jade';
import { marbledBone, smallBone } from '../../material/bone';
import { marbledClaw, smallClaw } from '../../material/claw';
import { flashBloom, lesserFlashBloom } from '../../material/flashBloom';
import { dreamtideGrass } from '../../material/dreamtideGrass';
import { shadowMote } from '../../material/shadowMote';
import { moonmeldDistillation } from '../../material/moonmeldDistillation';
import { orichalcumShard } from '../../material/orichalcumShard';
import { coreZongshiIngot } from '../../material/zongshiIngot';
import { vividClawEssence, vividBoneEssence } from '../../material/refinedMonsterParts';

export const empoweredFusingCauldronIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: {
    ...empoweredFusingCauldronMap.bodyForging,
    stacks: 1,
  },
  perfectItem: {
    ...empoweredFusingCauldronPlusMap.bodyForging,
    stacks: 1,
  },
  ingredients: [
    { item: netherJade, quantity: 3 },
    { item: smallBone, quantity: 3 },
    { item: smallClaw, quantity: 3 },
  ],
  name: `${empoweredFusingCauldronMap.bodyForging.name} Recipe`,
  description: `A recipe for an ${empoweredFusingCauldronMap.bodyForging.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'bodyForging',
  realmProgress: 'Late',
  difficulty: 'hard',
};

export const empoweredFusingCauldronIIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: {
    ...empoweredFusingCauldronMap.meridianOpening,
    stacks: 1,
  },
  perfectItem: {
    ...empoweredFusingCauldronPlusMap.meridianOpening,
    stacks: 1,
  },
  ingredients: [
    { item: netherJade, quantity: 9 },
    { item: lesserFlashBloom, quantity: 3 },
    { item: smallClaw, quantity: 9 },
  ],
  name: `${empoweredFusingCauldronMap.meridianOpening.name} Recipe`,
  description: `A recipe for an ${empoweredFusingCauldronMap.meridianOpening.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'meridianOpening',
  realmProgress: 'Late',
  difficulty: 'hard',
};

export const empoweredFusingCauldronIIIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: {
    ...empoweredFusingCauldronMap.qiCondensation,
    stacks: 1,
  },
  perfectItem: {
    ...empoweredFusingCauldronPlusMap.qiCondensation,
    stacks: 1,
  },
  ingredients: [
    { item: pureDragonJade, quantity: 3 },
    { item: shimmeringCopperite, quantity: 3 },
    { item: flashBloom, quantity: 3 },
  ],
  name: `${empoweredFusingCauldronMap.qiCondensation.name} Recipe`,
  description: `A recipe for an ${empoweredFusingCauldronMap.qiCondensation.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'qiCondensation',
  realmProgress: 'Late',
  difficulty: 'hard',
};

export const empoweredFusingCauldronIVRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: {
    ...empoweredFusingCauldronMap.coreFormation,
    stacks: 1,
  },
  perfectItem: {
    ...empoweredFusingCauldronPlusMap.coreFormation,
    stacks: 1,
  },
  sublimeItem: {
    ...empoweredFusingCauldronSMap.coreFormation,
    stacks: 1,
  },
  ingredients: [
    { item: dreamtideGrass, quantity: 3 },
    { item: shadowMote, quantity: 3 },
    { item: moonmeldDistillation, quantity: 3 },
  ],
  name: `${empoweredFusingCauldronMap.coreFormation.name} Recipe`,
  description: `A recipe for an ${empoweredFusingCauldronMap.coreFormation.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'coreFormation',
  realmProgress: 'Late',
  difficulty: 'hard',
};

export const empoweredFusingCauldronVRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: {
    ...empoweredFusingCauldronMap.pillarCreation,
    stacks: 1,
  },
  perfectItem: {
    ...empoweredFusingCauldronPlusMap.pillarCreation,
    stacks: 1,
  },
  sublimeItem: {
    ...empoweredFusingCauldronSMap.pillarCreation,
    stacks: 1,
  },
  ingredients: [
    { item: orichalcumShard, quantity: 3 },
    { item: marbledClaw, quantity: 3 },
    { item: marbledBone, quantity: 3 },
  ],
  name: `${empoweredFusingCauldronMap.pillarCreation.name} Recipe`,
  description: `A recipe for an ${empoweredFusingCauldronMap.pillarCreation.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'pillarCreation',
  realmProgress: 'Late',
  difficulty: 'hard',
};

export const empoweredFusingCauldronVIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: {
    ...empoweredFusingCauldronMap.lifeFlourishing,
    stacks: 1,
  },
  perfectItem: {
    ...empoweredFusingCauldronPlusMap.lifeFlourishing,
    stacks: 1,
  },
  sublimeItem: {
    ...empoweredFusingCauldronSMap.lifeFlourishing,
    stacks: 1,
  },
  ingredients: [
    { item: coreZongshiIngot, quantity: 3 },
    { item: vividClawEssence, quantity: 3 },
    { item: vividBoneEssence, quantity: 3 },
  ],
  name: `${empoweredFusingCauldronMap.lifeFlourishing.name} Recipe`,
  description: `A recipe for an ${empoweredFusingCauldronMap.lifeFlourishing.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'lifeFlourishing',
  realmProgress: 'Late',
  difficulty: 'hard',
};

export const empoweredFusingCauldronRecipes = [
  empoweredFusingCauldronIRecipe,
  empoweredFusingCauldronIIRecipe,
  empoweredFusingCauldronIIIRecipe,
  empoweredFusingCauldronIVRecipe,
  empoweredFusingCauldronVRecipe,
  empoweredFusingCauldronVIRecipe,
];
