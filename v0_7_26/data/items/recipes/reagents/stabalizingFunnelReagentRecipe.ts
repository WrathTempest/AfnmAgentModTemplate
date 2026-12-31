import { RecipeItem } from '../../../../types';
import icon from '../../../../assets/item/recipe/pillRecipe.png';
import { nebulaFern } from '../../material/nebulaFern';
import { hardBone, marbledBone, smallBone } from '../../material/bone';
import {
  greaterSpiritGrass,
  infusedSpiritGrass,
  lesserSpiritGrass,
  livingSpiritGrass,
} from '../../material/spiritGrass';
import { vividBoneEssence } from '../../material/refinedMonsterParts';
import { bloodIron, coldIron } from '../../material/iron';
import { resonatingSilver } from '../../material/resonatingSilver';
import { spiritFlameGrass } from '../../material/spiritFlameGrass';
import { fleshweavingDistillation } from '../../material/distillations';
import { stabilityCostReagentMap } from '../../pills/craftingReagents/stabilityCostReagent';

export const stabalizingFunnelReagentIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...stabilityCostReagentMap.bodyForging, stacks: 3 },
  perfectItem: { ...stabilityCostReagentMap.bodyForging, stacks: 5 },
  realmProgress: 'Middle',
  difficulty: 'medium',
  ingredients: [
    {
      item: smallBone,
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
  name: `${stabilityCostReagentMap.bodyForging.name} Recipe`,
  description: `The recipe for a ${stabilityCostReagentMap.bodyForging.name} suitable for a Body Forging cultivator.`,
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'bodyForging',
};

export const stabalizingFunnelReagentIIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...stabilityCostReagentMap.meridianOpening, stacks: 3 },
  perfectItem: { ...stabilityCostReagentMap.meridianOpening, stacks: 5 },
  realmProgress: 'Middle',
  difficulty: 'medium',
  ingredients: [
    {
      item: smallBone,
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
  name: `${stabilityCostReagentMap.meridianOpening.name} Recipe`,
  description: `The recipe for a ${stabilityCostReagentMap.meridianOpening.name} suitable for a Meridian Opening cultivator.`,
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'meridianOpening',
};

export const stabalizingFunnelReagentIIIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...stabilityCostReagentMap.qiCondensation, stacks: 3 },
  perfectItem: { ...stabilityCostReagentMap.qiCondensation, stacks: 5 },
  realmProgress: 'Middle',
  difficulty: 'medium',
  ingredients: [
    {
      item: hardBone,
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
  name: `${stabilityCostReagentMap.qiCondensation.name} Recipe`,
  description: `The recipe for a ${stabilityCostReagentMap.qiCondensation.name} suitable for a Qi Condensation cultivator.`,
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'qiCondensation',
};

export const stabalizingFunnelReagentIVRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...stabilityCostReagentMap.coreFormation, stacks: 3 },
  perfectItem: { ...stabilityCostReagentMap.coreFormation, stacks: 5 },
  realmProgress: 'Middle',
  difficulty: 'medium',
  ingredients: [
    {
      item: hardBone,
      quantity: 5,
    },
    {
      item: spiritFlameGrass,
      quantity: 5,
    },
    {
      item: nebulaFern,
      quantity: 2,
    },
  ],
  name: `${stabilityCostReagentMap.coreFormation.name} Recipe`,
  description: `The recipe for a ${stabilityCostReagentMap.coreFormation.name} suitable for a Core Formation cultivator.`,
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'coreFormation',
};

export const stabalizingFunnelReagentVRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...stabilityCostReagentMap.pillarCreation, stacks: 3 },
  perfectItem: { ...stabilityCostReagentMap.pillarCreation, stacks: 5 },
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
      item: fleshweavingDistillation,
      quantity: 1,
    },
  ],
  name: `${stabilityCostReagentMap.pillarCreation.name} Recipe`,
  description: `The recipe for a ${stabilityCostReagentMap.pillarCreation.name} suitable for a Pillar Creation cultivator.`,
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'pillarCreation',
};

export const stabalizingFunnelReagentVIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...stabilityCostReagentMap.lifeFlourishing, stacks: 3 },
  perfectItem: { ...stabilityCostReagentMap.lifeFlourishing, stacks: 5 },
  realmProgress: 'Middle',
  difficulty: 'medium',
  ingredients: [
    {
      item: vividBoneEssence,
      quantity: 3,
    },
    {
      item: livingSpiritGrass,
      quantity: 2,
    },
  ],
  name: `${stabilityCostReagentMap.lifeFlourishing.name} Recipe`,
  description: `The recipe for a ${stabilityCostReagentMap.lifeFlourishing.name} suitable for a Life Flourishing cultivator.`,
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'lifeFlourishing',
};

export const stabalizingFunnelReagentRecipes = [
  stabalizingFunnelReagentIRecipe,
  stabalizingFunnelReagentIIRecipe,
  stabalizingFunnelReagentIIIRecipe,
  stabalizingFunnelReagentIVRecipe,
  stabalizingFunnelReagentVRecipe,
  stabalizingFunnelReagentVIRecipe,
];
