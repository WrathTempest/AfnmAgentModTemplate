import { RecipeItem } from '../../../../types';
import icon from '../../../../assets/item/recipe/pillRecipe.png';
import { controlReagentMap } from '../../pills/craftingReagents/controlReagent';
import { hardBone, marbledBone, smallBone } from '../../material/bone';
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
import { spiritDewBud } from '../../material/spiritDewBud';

export const controlReagentIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...controlReagentMap.bodyForging, stacks: 3 },
  perfectItem: { ...controlReagentMap.bodyForging, stacks: 5 },
  realmProgress: 'Middle',
  difficulty: 'medium',
  ingredients: [
    {
      item: smallBone,
      quantity: 3,
    },
    {
      item: lesserSpiritGrass,
      quantity: 3,
    },
  ],
  name: `${controlReagentMap.bodyForging.name} Recipe`,
  description: `The recipe for a ${controlReagentMap.bodyForging.name} suitable for a Body Forging cultivator.`,
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'bodyForging',
};

export const controlReagentIIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...controlReagentMap.meridianOpening, stacks: 3 },
  perfectItem: { ...controlReagentMap.meridianOpening, stacks: 5 },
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
  ],
  name: `${controlReagentMap.meridianOpening.name} Recipe`,
  description: `The recipe for a ${controlReagentMap.meridianOpening.name} suitable for a Meridian Opening cultivator.`,
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'meridianOpening',
};

export const controlReagentIIIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...controlReagentMap.qiCondensation, stacks: 3 },
  perfectItem: { ...controlReagentMap.qiCondensation, stacks: 5 },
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
  ],
  name: `${controlReagentMap.qiCondensation.name} Recipe`,
  description: `The recipe for a ${controlReagentMap.qiCondensation.name} suitable for a Qi Condensation cultivator.`,
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'qiCondensation',
};

export const controlReagentIVRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...controlReagentMap.coreFormation, stacks: 3 },
  perfectItem: { ...controlReagentMap.coreFormation, stacks: 5 },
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
      item: resonanceQuartz,
      quantity: 2,
    },
  ],
  name: `${controlReagentMap.coreFormation.name} Recipe`,
  description: `The recipe for a ${controlReagentMap.coreFormation.name} suitable for a Core Formation cultivator.`,
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'coreFormation',
};

export const controlReagentVRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...controlReagentMap.pillarCreation, stacks: 3 },
  perfectItem: { ...controlReagentMap.pillarCreation, stacks: 5 },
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
  name: `${controlReagentMap.pillarCreation.name} Recipe`,
  description: `The recipe for a ${controlReagentMap.pillarCreation.name} suitable for a Pillar Creation cultivator.`,
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'pillarCreation',
};

export const controlReagentVIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...controlReagentMap.lifeFlourishing, stacks: 3 },
  perfectItem: { ...controlReagentMap.lifeFlourishing, stacks: 5 },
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
  name: `${controlReagentMap.lifeFlourishing.name} Recipe`,
  description: `The recipe for a ${controlReagentMap.lifeFlourishing.name} suitable for a Life Flourishing cultivator.`,
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'lifeFlourishing',
};

export const controlReagentRecipes = [
  controlReagentIRecipe,
  controlReagentIIRecipe,
  controlReagentIIIRecipe,
  controlReagentIVRecipe,
  controlReagentVRecipe,
  controlReagentVIRecipe,
];
