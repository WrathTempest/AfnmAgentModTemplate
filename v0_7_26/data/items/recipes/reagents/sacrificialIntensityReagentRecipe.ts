import { RecipeItem } from '../../../../types';
import icon from '../../../../assets/item/recipe/pillRecipe.png';
import { passiveCompletionReagentMap } from '../../pills/craftingReagents/passiveCompletionReagent';
import { hardScale, marbledScale, smallScale } from '../../material/scale';
import {
  greaterSpiritGrass,
  infusedSpiritGrass,
  lesserSpiritGrass,
  livingSpiritGrass,
} from '../../material/spiritGrass';
import { vividScaleEssence, vividClawEssence } from '../../material/refinedMonsterParts';
import { ironOre } from '../../material/iron';
import { resonatingSilver } from '../../material/resonatingSilver';
import { shimmeringCopperite } from '../../material/copper';
import { spiritFlameGrass } from '../../material/spiritFlameGrass';
import { zongshiIngot } from '../../material/zongshiIngot';
import { furyDistillation } from '../../material/distillations';

export const sacrificialIntensityReagentIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...passiveCompletionReagentMap.bodyForging, stacks: 3 },
  perfectItem: { ...passiveCompletionReagentMap.bodyForging, stacks: 5 },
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
      item: ironOre,
      quantity: 1,
    },
  ],
  name: `${passiveCompletionReagentMap.bodyForging.name} Recipe`,
  description: `The recipe for a ${passiveCompletionReagentMap.bodyForging.name} suitable for a Body Forging cultivator.`,
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'bodyForging',
};

export const sacrificialIntensityReagentIIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...passiveCompletionReagentMap.meridianOpening, stacks: 3 },
  perfectItem: { ...passiveCompletionReagentMap.meridianOpening, stacks: 5 },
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
      item: ironOre,
      quantity: 2,
    },
  ],
  name: `${passiveCompletionReagentMap.meridianOpening.name} Recipe`,
  description: `The recipe for a ${passiveCompletionReagentMap.meridianOpening.name} suitable for a Meridian Opening cultivator.`,
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'meridianOpening',
};

export const sacrificialIntensityReagentIIIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...passiveCompletionReagentMap.qiCondensation, stacks: 3 },
  perfectItem: { ...passiveCompletionReagentMap.qiCondensation, stacks: 5 },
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
      item: shimmeringCopperite,
      quantity: 1,
    },
  ],
  name: `${passiveCompletionReagentMap.qiCondensation.name} Recipe`,
  description: `The recipe for a ${passiveCompletionReagentMap.qiCondensation.name} suitable for a Qi Condensation cultivator.`,
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'qiCondensation',
};

export const sacrificialIntensityReagentIVRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...passiveCompletionReagentMap.coreFormation, stacks: 3 },
  perfectItem: { ...passiveCompletionReagentMap.coreFormation, stacks: 5 },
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
      item: zongshiIngot,
      quantity: 2,
    },
  ],
  name: `${passiveCompletionReagentMap.coreFormation.name} Recipe`,
  description: `The recipe for a ${passiveCompletionReagentMap.coreFormation.name} suitable for a Core Formation cultivator.`,
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'coreFormation',
};

export const sacrificialIntensityReagentVRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...passiveCompletionReagentMap.pillarCreation, stacks: 3 },
  perfectItem: { ...passiveCompletionReagentMap.pillarCreation, stacks: 5 },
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
      item: furyDistillation,
      quantity: 1,
    },
  ],
  name: `${passiveCompletionReagentMap.pillarCreation.name} Recipe`,
  description: `The recipe for a ${passiveCompletionReagentMap.pillarCreation.name} suitable for a Pillar Creation cultivator.`,
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'pillarCreation',
};

export const sacrificialIntensityReagentVIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...passiveCompletionReagentMap.lifeFlourishing, stacks: 3 },
  perfectItem: { ...passiveCompletionReagentMap.lifeFlourishing, stacks: 5 },
  realmProgress: 'Middle',
  difficulty: 'medium',
  ingredients: [
    {
      item: vividScaleEssence,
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
  name: `${passiveCompletionReagentMap.lifeFlourishing.name} Recipe`,
  description: `The recipe for a ${passiveCompletionReagentMap.lifeFlourishing.name} suitable for a Life Flourishing cultivator.`,
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'lifeFlourishing',
};

export const sacrificialIntensityReagentRecipes = [
  sacrificialIntensityReagentIRecipe,
  sacrificialIntensityReagentIIRecipe,
  sacrificialIntensityReagentIIIRecipe,
  sacrificialIntensityReagentIVRecipe,
  sacrificialIntensityReagentVRecipe,
  sacrificialIntensityReagentVIRecipe,
];
