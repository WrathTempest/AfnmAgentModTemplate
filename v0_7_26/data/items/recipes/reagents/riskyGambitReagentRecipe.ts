import { RecipeItem } from '../../../../types';
import icon from '../../../../assets/item/recipe/pillRecipe.png';
import { penaltyScalingReagentMap } from '../../pills/craftingReagents/penaltyScalingReagent';
import { hardBone, marbledBone, smallBone } from '../../material/bone';
import {
  greaterSpiritGrass,
  infusedSpiritGrass,
  lesserSpiritGrass,
  livingSpiritGrass,
} from '../../material/spiritGrass';
import { vividBoneEssence } from '../../material/refinedMonsterParts';
import { flaringYangBud } from '../../material/flaringYangBud';
import { resonatingSilver } from '../../material/resonatingSilver';
import { dragoneyeGold } from '../../material/gold';
import { spiritFlameGrass } from '../../material/spiritFlameGrass';
import { etherealHerb } from '../../material/etherealHerb';
import { spiritDewBud } from '../../material/spiritDewBud';

export const riskyGambitReagentIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...penaltyScalingReagentMap.bodyForging, stacks: 3 },
  perfectItem: { ...penaltyScalingReagentMap.bodyForging, stacks: 5 },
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
      item: flaringYangBud,
      quantity: 1,
    },
  ],
  name: `${penaltyScalingReagentMap.bodyForging.name} Recipe`,
  description: `The recipe for a ${penaltyScalingReagentMap.bodyForging.name} suitable for a Body Forging cultivator.`,
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'bodyForging',
};

export const riskyGambitReagentIIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...penaltyScalingReagentMap.meridianOpening, stacks: 3 },
  perfectItem: { ...penaltyScalingReagentMap.meridianOpening, stacks: 5 },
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
      item: flaringYangBud,
      quantity: 2,
    },
    {
      item: resonatingSilver,
      quantity: 1,
    },
  ],
  name: `${penaltyScalingReagentMap.meridianOpening.name} Recipe`,
  description: `The recipe for a ${penaltyScalingReagentMap.meridianOpening.name} suitable for a Meridian Opening cultivator.`,
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'meridianOpening',
};

export const riskyGambitReagentIIIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...penaltyScalingReagentMap.qiCondensation, stacks: 3 },
  perfectItem: { ...penaltyScalingReagentMap.qiCondensation, stacks: 5 },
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
      item: dragoneyeGold,
      quantity: 1,
    },
  ],
  name: `${penaltyScalingReagentMap.qiCondensation.name} Recipe`,
  description: `The recipe for a ${penaltyScalingReagentMap.qiCondensation.name} suitable for a Qi Condensation cultivator.`,
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'qiCondensation',
};

export const riskyGambitReagentIVRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...penaltyScalingReagentMap.coreFormation, stacks: 3 },
  perfectItem: { ...penaltyScalingReagentMap.coreFormation, stacks: 5 },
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
      item: etherealHerb,
      quantity: 1,
    },
  ],
  name: `${penaltyScalingReagentMap.coreFormation.name} Recipe`,
  description: `The recipe for a ${penaltyScalingReagentMap.coreFormation.name} suitable for a Core Formation cultivator.`,
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'coreFormation',
};

export const riskyGambitReagentVRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...penaltyScalingReagentMap.pillarCreation, stacks: 3 },
  perfectItem: { ...penaltyScalingReagentMap.pillarCreation, stacks: 5 },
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
  name: `${penaltyScalingReagentMap.pillarCreation.name} Recipe`,
  description: `The recipe for a ${penaltyScalingReagentMap.pillarCreation.name} suitable for a Pillar Creation cultivator.`,
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'pillarCreation',
};

export const riskyGambitReagentVIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...penaltyScalingReagentMap.lifeFlourishing, stacks: 3 },
  perfectItem: { ...penaltyScalingReagentMap.lifeFlourishing, stacks: 5 },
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
  name: `${penaltyScalingReagentMap.lifeFlourishing.name} Recipe`,
  description: `The recipe for a ${penaltyScalingReagentMap.lifeFlourishing.name} suitable for a Life Flourishing cultivator.`,
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'lifeFlourishing',
};

export const riskyGambitReagentRecipes = [
  riskyGambitReagentIRecipe,
  riskyGambitReagentIIRecipe,
  riskyGambitReagentIIIRecipe,
  riskyGambitReagentIVRecipe,
  riskyGambitReagentVRecipe,
  riskyGambitReagentVIRecipe,
];
