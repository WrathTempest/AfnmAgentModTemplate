import { RecipeItem } from '../../../../types';
import icon from '../../../../assets/item/recipe/pillRecipe.png';
import { passivePerfectionReagentMap } from '../../pills/craftingReagents/passivePerfection';
import { hardBone, marbledBone, smallBone } from '../../material/bone';
import {
  greaterSpiritGrass,
  infusedSpiritGrass,
  lesserSpiritGrass,
  livingSpiritGrass,
} from '../../material/spiritGrass';
import { vividBoneEssence, vividClawEssence } from '../../material/refinedMonsterParts';
import { ironOre } from '../../material/iron';
import { resonatingSilver } from '../../material/resonatingSilver';
import { shimmeringCopperite } from '../../material/copper';
import { spiritFlameGrass } from '../../material/spiritFlameGrass';
import { zongshiIngot } from '../../material/zongshiIngot';
import { furyDistillation } from '../../material/distillations';

export const sacrificialControlReagentIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...passivePerfectionReagentMap.bodyForging, stacks: 3 },
  perfectItem: { ...passivePerfectionReagentMap.bodyForging, stacks: 5 },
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
      item: ironOre,
      quantity: 1,
    },
  ],
  name: `${passivePerfectionReagentMap.bodyForging.name} Recipe`,
  description: `The recipe for a ${passivePerfectionReagentMap.bodyForging.name} suitable for a Body Forging cultivator.`,
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'bodyForging',
};

export const sacrificialControlReagentIIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...passivePerfectionReagentMap.meridianOpening, stacks: 3 },
  perfectItem: { ...passivePerfectionReagentMap.meridianOpening, stacks: 5 },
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
      item: ironOre,
      quantity: 2,
    },
  ],
  name: `${passivePerfectionReagentMap.meridianOpening.name} Recipe`,
  description: `The recipe for a ${passivePerfectionReagentMap.meridianOpening.name} suitable for a Meridian Opening cultivator.`,
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'meridianOpening',
};

export const sacrificialControlReagentIIIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...passivePerfectionReagentMap.qiCondensation, stacks: 3 },
  perfectItem: { ...passivePerfectionReagentMap.qiCondensation, stacks: 5 },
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
      item: shimmeringCopperite,
      quantity: 1,
    },
  ],
  name: `${passivePerfectionReagentMap.qiCondensation.name} Recipe`,
  description: `The recipe for a ${passivePerfectionReagentMap.qiCondensation.name} suitable for a Qi Condensation cultivator.`,
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'qiCondensation',
};

export const sacrificialControlReagentIVRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...passivePerfectionReagentMap.coreFormation, stacks: 3 },
  perfectItem: { ...passivePerfectionReagentMap.coreFormation, stacks: 5 },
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
      item: zongshiIngot,
      quantity: 2,
    },
  ],
  name: `${passivePerfectionReagentMap.coreFormation.name} Recipe`,
  description: `The recipe for a ${passivePerfectionReagentMap.coreFormation.name} suitable for a Core Formation cultivator.`,
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'coreFormation',
};

export const sacrificialControlReagentVRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...passivePerfectionReagentMap.pillarCreation, stacks: 3 },
  perfectItem: { ...passivePerfectionReagentMap.pillarCreation, stacks: 5 },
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
      item: furyDistillation,
      quantity: 1,
    },
  ],
  name: `${passivePerfectionReagentMap.pillarCreation.name} Recipe`,
  description: `The recipe for a ${passivePerfectionReagentMap.pillarCreation.name} suitable for a Pillar Creation cultivator.`,
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'pillarCreation',
};

export const sacrificialControlReagentVIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...passivePerfectionReagentMap.lifeFlourishing, stacks: 3 },
  perfectItem: { ...passivePerfectionReagentMap.lifeFlourishing, stacks: 5 },
  realmProgress: 'Middle',
  difficulty: 'medium',
  ingredients: [
    {
      item: vividBoneEssence,
      quantity: 2,
    },
    {
      item: livingSpiritGrass,
      quantity: 2,
    },
    {
      item: vividClawEssence,
      quantity: 1,
    },
  ],
  name: `${passivePerfectionReagentMap.lifeFlourishing.name} Recipe`,
  description: `The recipe for a ${passivePerfectionReagentMap.lifeFlourishing.name} suitable for a Life Flourishing cultivator.`,
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'lifeFlourishing',
};

export const sacrificialControlReagentRecipes = [
  sacrificialControlReagentIRecipe,
  sacrificialControlReagentIIRecipe,
  sacrificialControlReagentIIIRecipe,
  sacrificialControlReagentIVRecipe,
  sacrificialControlReagentVRecipe,
  sacrificialControlReagentVIRecipe,
];
