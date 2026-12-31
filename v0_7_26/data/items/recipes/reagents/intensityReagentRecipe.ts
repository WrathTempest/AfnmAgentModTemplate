import { RecipeItem } from '../../../../types';
import icon from '../../../../assets/item/recipe/pillRecipe.png';
import { intensityReagentMap } from '../../pills/craftingReagents/intensityReagent';
import {
  greaterSpiritGrass,
  infusedSpiritGrass,
  lesserSpiritGrass,
  livingSpiritGrass,
} from '../../material/spiritGrass';
import { vividBoneEssence } from '../../material/refinedMonsterParts';
import { resonatingSilver } from '../../material/resonatingSilver';
import { spiritFlameGrass } from '../../material/spiritFlameGrass';
import { resonanceQuartz } from '../../material/resonanceQuartz';
import { hardScale, smallScale } from '../../material/scale';
import { marbledBone } from '../../material/bone';
import { spiritDewBud } from '../../material/spiritDewBud';

export const intensityReagentIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...intensityReagentMap.bodyForging, stacks: 3 },
  perfectItem: { ...intensityReagentMap.bodyForging, stacks: 5 },
  realmProgress: 'Middle',
  difficulty: 'medium',
  ingredients: [
    {
      item: smallScale,
      quantity: 3,
    },
    {
      item: lesserSpiritGrass,
      quantity: 3,
    },
  ],
  name: `${intensityReagentMap.bodyForging.name} Recipe`,
  description: `The recipe for a ${intensityReagentMap.bodyForging.name} suitable for a Body Forging cultivator.`,
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'bodyForging',
};

export const intensityReagentIIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...intensityReagentMap.meridianOpening, stacks: 3 },
  perfectItem: { ...intensityReagentMap.meridianOpening, stacks: 5 },
  realmProgress: 'Middle',
  difficulty: 'medium',
  ingredients: [
    {
      item: smallScale,
      quantity: 5,
    },
    {
      item: lesserSpiritGrass,
      quantity: 5,
    },
    {
      item: resonatingSilver,
      quantity: 1,
    },
  ],
  name: `${intensityReagentMap.meridianOpening.name} Recipe`,
  description: `The recipe for a ${intensityReagentMap.meridianOpening.name} suitable for a Meridian Opening cultivator.`,
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'meridianOpening',
};

export const intensityReagentIIIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...intensityReagentMap.qiCondensation, stacks: 3 },
  perfectItem: { ...intensityReagentMap.qiCondensation, stacks: 5 },
  realmProgress: 'Middle',
  difficulty: 'medium',
  ingredients: [
    {
      item: hardScale,
      quantity: 3,
    },
    {
      item: greaterSpiritGrass,
      quantity: 3,
    },
  ],
  name: `${intensityReagentMap.qiCondensation.name} Recipe`,
  description: `The recipe for a ${intensityReagentMap.qiCondensation.name} suitable for a Qi Condensation cultivator.`,
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'qiCondensation',
};

export const intensityReagentIVRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...intensityReagentMap.coreFormation, stacks: 3 },
  perfectItem: { ...intensityReagentMap.coreFormation, stacks: 5 },
  realmProgress: 'Middle',
  difficulty: 'medium',
  ingredients: [
    {
      item: hardScale,
      quantity: 5,
    },
    {
      item: spiritFlameGrass,
      quantity: 5,
    },
    {
      item: resonanceQuartz,
      quantity: 2,
    },
  ],
  name: `${intensityReagentMap.coreFormation.name} Recipe`,
  description: `The recipe for a ${intensityReagentMap.coreFormation.name} suitable for a Core Formation cultivator.`,
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'coreFormation',
};

export const intensityReagentVRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...intensityReagentMap.pillarCreation, stacks: 3 },
  perfectItem: { ...intensityReagentMap.pillarCreation, stacks: 5 },
  realmProgress: 'Middle',
  difficulty: 'medium',
  ingredients: [
    {
      item: marbledBone,
      quantity: 2,
    },
    {
      item: infusedSpiritGrass,
      quantity: 2,
    },
    {
      item: spiritDewBud,
      quantity: 1,
    },
  ],
  name: `${intensityReagentMap.pillarCreation.name} Recipe`,
  description: `The recipe for a ${intensityReagentMap.pillarCreation.name} suitable for a Pillar Creation cultivator.`,
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'pillarCreation',
};

export const intensityReagentVIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...intensityReagentMap.lifeFlourishing, stacks: 3 },
  perfectItem: { ...intensityReagentMap.lifeFlourishing, stacks: 5 },
  realmProgress: 'Middle',
  difficulty: 'medium',
  ingredients: [
    {
      item: vividBoneEssence,
      quantity: 2,
    },
    {
      item: livingSpiritGrass,
      quantity: 3,
    },
  ],
  name: `${intensityReagentMap.lifeFlourishing.name} Recipe`,
  description: `The recipe for a ${intensityReagentMap.lifeFlourishing.name} suitable for a Life Flourishing cultivator.`,
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'lifeFlourishing',
};

export const intensityReagentRecipes = [
  intensityReagentIRecipe,
  intensityReagentIIRecipe,
  intensityReagentIIIRecipe,
  intensityReagentIVRecipe,
  intensityReagentVRecipe,
  intensityReagentVIRecipe,
];
