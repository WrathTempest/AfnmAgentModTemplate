import { RecipeItem } from '../../../../types';
import {
  craftedIntensityPillMap,
  craftedIntensityPillPlusMap,
  craftedIntensityPillSMap,
} from '../../pills/craftingPills/intensityPill';
import icon from '../../../../assets/item/recipe/pillRecipe.png';
import { flaringYangBud } from '../../material/flaringYangBud';
import {
  greaterSpiritGrass,
  infusedSpiritGrass,
  lesserSpiritGrass,
} from '../../material/spiritGrass';
import { burningBlood } from '../../material/burningBlood';
import { trueflameOrchid } from '../../material/trueflameOrchid';
import { spiritFlameGrass } from '../../material/spiritFlameGrass';
import { divineFuryLotus } from '../../material/divineFuryLotus';
import { starfireOrchid } from '../../material/starfireOrchid';
import { vividClawAsh } from '../../material/refinedMonsterParts';

export const craftedIntensityPillRecipeI: RecipeItem = {
  kind: 'recipe',
  name: `${craftedIntensityPillMap.bodyForging.name} Recipe`,
  description: `The recipe for a ${craftedIntensityPillMap.bodyForging.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'bodyForging',
  baseItem: { ...craftedIntensityPillMap.bodyForging, stacks: 3 },
  perfectItem: { ...craftedIntensityPillPlusMap.bodyForging, stacks: 3 },
  ingredients: [
    {
      item: flaringYangBud,
      quantity: 2,
    },
    {
      item: lesserSpiritGrass,
      quantity: 2,
    },
  ],
  realmProgress: 'Middle',
  difficulty: 'medium',
};

export const craftedIntensityPillRecipeII: RecipeItem = {
  kind: 'recipe',
  name: `${craftedIntensityPillMap.meridianOpening.name} Recipe`,
  description: `The recipe for a ${craftedIntensityPillMap.meridianOpening.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'meridianOpening',
  baseItem: { ...craftedIntensityPillMap.meridianOpening, stacks: 3 },
  perfectItem: { ...craftedIntensityPillPlusMap.meridianOpening, stacks: 3 },
  ingredients: [
    {
      item: flaringYangBud,
      quantity: 4,
    },
    {
      item: burningBlood,
      quantity: 1,
    },
  ],
  realmProgress: 'Middle',
  difficulty: 'medium',
};

export const craftedIntensityPillRecipeIII: RecipeItem = {
  kind: 'recipe',
  name: `${craftedIntensityPillMap.qiCondensation.name} Recipe`,
  description: `The recipe for a ${craftedIntensityPillMap.qiCondensation.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'qiCondensation',
  baseItem: { ...craftedIntensityPillMap.qiCondensation, stacks: 3 },
  perfectItem: { ...craftedIntensityPillPlusMap.qiCondensation, stacks: 3 },
  ingredients: [
    {
      item: flaringYangBud,
      quantity: 5,
    },
    {
      item: greaterSpiritGrass,
      quantity: 2,
    },
    {
      item: trueflameOrchid,
      quantity: 1,
    },
  ],
  realmProgress: 'Middle',
  difficulty: 'medium',
};

export const craftedIntensityPillRecipeIV: RecipeItem = {
  kind: 'recipe',
  name: `${craftedIntensityPillMap.coreFormation.name} Recipe`,
  description: `The recipe for a ${craftedIntensityPillMap.coreFormation.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'coreFormation',
  baseItem: { ...craftedIntensityPillMap.coreFormation, stacks: 3 },
  perfectItem: { ...craftedIntensityPillPlusMap.coreFormation, stacks: 3 },
  sublimeItem: { ...craftedIntensityPillSMap.coreFormation, stacks: 3 },
  ingredients: [
    {
      item: trueflameOrchid,
      quantity: 3,
    },
    {
      item: spiritFlameGrass,
      quantity: 3,
    },
  ],
  realmProgress: 'Middle',
  difficulty: 'medium',
};

export const craftedIntensityPillRecipeV: RecipeItem = {
  kind: 'recipe',
  name: `${craftedIntensityPillMap.pillarCreation.name} Recipe`,
  description: `The recipe for a ${craftedIntensityPillMap.pillarCreation.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'pillarCreation',
  baseItem: { ...craftedIntensityPillMap.pillarCreation, stacks: 3 },
  perfectItem: { ...craftedIntensityPillPlusMap.pillarCreation, stacks: 3 },
  sublimeItem: { ...craftedIntensityPillSMap.pillarCreation, stacks: 3 },
  ingredients: [
    {
      item: divineFuryLotus,
      quantity: 2,
    },
    {
      item: infusedSpiritGrass,
      quantity: 2,
    },
  ],
  realmProgress: 'Middle',
  difficulty: 'medium',
};

export const craftedIntensityPillRecipeVI: RecipeItem = {
  kind: 'recipe',
  name: `${craftedIntensityPillMap.lifeFlourishing.name} Recipe`,
  description: `The recipe for a ${craftedIntensityPillMap.lifeFlourishing.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'lifeFlourishing',
  baseItem: { ...craftedIntensityPillMap.lifeFlourishing, stacks: 3 },
  perfectItem: { ...craftedIntensityPillPlusMap.lifeFlourishing, stacks: 3 },
  sublimeItem: { ...craftedIntensityPillSMap.lifeFlourishing, stacks: 3 },
  ingredients: [
    {
      item: starfireOrchid,
      quantity: 2,
    },
    {
      item: vividClawAsh,
      quantity: 2,
    },
  ],
  realmProgress: 'Middle',
  difficulty: 'medium',
};

export const craftedIntensityPillRecipes = [
  craftedIntensityPillRecipeI,
  craftedIntensityPillRecipeII,
  craftedIntensityPillRecipeIII,
  craftedIntensityPillRecipeIV,
  craftedIntensityPillRecipeV,
  craftedIntensityPillRecipeVI,
];
