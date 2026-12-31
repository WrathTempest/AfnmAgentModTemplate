import { RecipeItem } from '../../../../types';
import icon from '../../../../assets/item/recipe/pillRecipe.png';
import { methodicalReagentMap } from '../../pills/craftingReagents/methodicalReagent';
import { starryOrchid } from '../../material/starryOrchid';
import { hardScale, marbledScale, smallScale } from '../../material/scale';
import {
  greaterSpiritGrass,
  infusedSpiritGrass,
  lesserSpiritGrass,
  livingSpiritGrass,
} from '../../material/spiritGrass';
import { vividScaleEssence } from '../../material/refinedMonsterParts';
import { bloodIron, coldIron } from '../../material/iron';
import { resonatingSilver } from '../../material/resonatingSilver';
import { spiritFlameGrass } from '../../material/spiritFlameGrass';
import { aegisDistillation } from '../../material/distillations';

export const delicateActionReagentIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...methodicalReagentMap.bodyForging, stacks: 3 },
  perfectItem: { ...methodicalReagentMap.bodyForging, stacks: 5 },
  realmProgress: 'Middle',
  difficulty: 'medium',
  ingredients: [
    {
      item: smallScale,
      quantity: 2,
    },
    {
      item: lesserSpiritGrass,
      quantity: 2,
    },
    {
      item: coldIron,
      quantity: 1,
    },
  ],
  name: `${methodicalReagentMap.bodyForging.name} Recipe`,
  description: `The recipe for a ${methodicalReagentMap.bodyForging.name} suitable for a Body Forging cultivator.`,
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'bodyForging',
};

export const delicateActionReagentIIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...methodicalReagentMap.meridianOpening, stacks: 3 },
  perfectItem: { ...methodicalReagentMap.meridianOpening, stacks: 5 },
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
    {
      item: coldIron,
      quantity: 2,
    },
  ],
  name: `${methodicalReagentMap.meridianOpening.name} Recipe`,
  description: `The recipe for a ${methodicalReagentMap.meridianOpening.name} suitable for a Meridian Opening cultivator.`,
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'meridianOpening',
};

export const delicateActionReagentIIIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...methodicalReagentMap.qiCondensation, stacks: 3 },
  perfectItem: { ...methodicalReagentMap.qiCondensation, stacks: 5 },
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
    {
      item: bloodIron,
      quantity: 1,
    },
  ],
  name: `${methodicalReagentMap.qiCondensation.name} Recipe`,
  description: `The recipe for a ${methodicalReagentMap.qiCondensation.name} suitable for a Qi Condensation cultivator.`,
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'qiCondensation',
};

export const delicateActionReagentIVRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...methodicalReagentMap.coreFormation, stacks: 3 },
  perfectItem: { ...methodicalReagentMap.coreFormation, stacks: 5 },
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
      item: starryOrchid,
      quantity: 2,
    },
  ],
  name: `${methodicalReagentMap.coreFormation.name} Recipe`,
  description: `The recipe for a ${methodicalReagentMap.coreFormation.name} suitable for a Core Formation cultivator.`,
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'coreFormation',
};

export const delicateActionReagentVRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...methodicalReagentMap.pillarCreation, stacks: 3 },
  perfectItem: { ...methodicalReagentMap.pillarCreation, stacks: 5 },
  realmProgress: 'Middle',
  difficulty: 'medium',
  ingredients: [
    {
      item: marbledScale,
      quantity: 2,
    },
    {
      item: infusedSpiritGrass,
      quantity: 2,
    },
    {
      item: aegisDistillation,
      quantity: 1,
    },
  ],
  name: `${methodicalReagentMap.pillarCreation.name} Recipe`,
  description: `The recipe for a ${methodicalReagentMap.pillarCreation.name} suitable for a Pillar Creation cultivator.`,
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'pillarCreation',
};

export const delicateActionReagentVIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...methodicalReagentMap.lifeFlourishing, stacks: 3 },
  perfectItem: { ...methodicalReagentMap.lifeFlourishing, stacks: 5 },
  realmProgress: 'Middle',
  difficulty: 'medium',
  ingredients: [
    {
      item: vividScaleEssence,
      quantity: 3,
    },
    {
      item: livingSpiritGrass,
      quantity: 2,
    },
  ],
  name: `${methodicalReagentMap.lifeFlourishing.name} Recipe`,
  description: `The recipe for a ${methodicalReagentMap.lifeFlourishing.name} suitable for a Life Flourishing cultivator.`,
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'lifeFlourishing',
};

export const delicateActionReagentRecipes = [
  delicateActionReagentIRecipe,
  delicateActionReagentIIRecipe,
  delicateActionReagentIIIRecipe,
  delicateActionReagentIVRecipe,
  delicateActionReagentVRecipe,
  delicateActionReagentVIRecipe,
];
