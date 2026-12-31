import { RecipeItem } from '../../../../types';
import {
  craftedControlPillMap,
  craftedControlPillPlusMap,
  craftedControlPillSMap,
} from '../../pills/craftingPills/controlPill';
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
import { vividBoneAsh } from '../../material/refinedMonsterParts';

export const craftedControlPillRecipeI: RecipeItem = {
  kind: 'recipe',
  name: `${craftedControlPillMap.bodyForging.name} Recipe`,
  description: `The recipe for a ${craftedControlPillMap.bodyForging.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'bodyForging',
  baseItem: { ...craftedControlPillMap.bodyForging, stacks: 3 },
  perfectItem: { ...craftedControlPillPlusMap.bodyForging, stacks: 3 },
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

export const craftedControlPillRecipeII: RecipeItem = {
  kind: 'recipe',
  name: `${craftedControlPillMap.meridianOpening.name} Recipe`,
  description: `The recipe for a ${craftedControlPillMap.meridianOpening.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'meridianOpening',
  baseItem: { ...craftedControlPillMap.meridianOpening, stacks: 3 },
  perfectItem: { ...craftedControlPillPlusMap.meridianOpening, stacks: 3 },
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

export const craftedControlPillRecipeIII: RecipeItem = {
  kind: 'recipe',
  name: `${craftedControlPillMap.qiCondensation.name} Recipe`,
  description: `The recipe for a ${craftedControlPillMap.qiCondensation.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'qiCondensation',
  baseItem: { ...craftedControlPillMap.qiCondensation, stacks: 3 },
  perfectItem: { ...craftedControlPillPlusMap.qiCondensation, stacks: 3 },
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

export const craftedControlPillRecipeIV: RecipeItem = {
  kind: 'recipe',
  name: `${craftedControlPillMap.coreFormation.name} Recipe`,
  description: `The recipe for a ${craftedControlPillMap.coreFormation.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'coreFormation',
  baseItem: { ...craftedControlPillMap.coreFormation, stacks: 3 },
  perfectItem: { ...craftedControlPillPlusMap.coreFormation, stacks: 3 },
  sublimeItem: { ...craftedControlPillSMap.coreFormation, stacks: 3 },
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

export const craftedControlPillRecipeV: RecipeItem = {
  kind: 'recipe',
  name: `${craftedControlPillMap.pillarCreation.name} Recipe`,
  description: `The recipe for a ${craftedControlPillMap.pillarCreation.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'pillarCreation',
  baseItem: { ...craftedControlPillMap.pillarCreation, stacks: 3 },
  perfectItem: { ...craftedControlPillPlusMap.pillarCreation, stacks: 3 },
  sublimeItem: { ...craftedControlPillSMap.pillarCreation, stacks: 3 },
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

export const craftedControlPillRecipeVI: RecipeItem = {
  kind: 'recipe',
  name: `${craftedControlPillMap.lifeFlourishing.name} Recipe`,
  description: `The recipe for a ${craftedControlPillMap.lifeFlourishing.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'lifeFlourishing',
  baseItem: { ...craftedControlPillMap.lifeFlourishing, stacks: 3 },
  perfectItem: { ...craftedControlPillPlusMap.lifeFlourishing, stacks: 3 },
  sublimeItem: { ...craftedControlPillSMap.lifeFlourishing, stacks: 3 },
  ingredients: [
    {
      item: starfireOrchid,
      quantity: 2,
    },
    {
      item: vividBoneAsh,
      quantity: 2,
    },
  ],
  realmProgress: 'Middle',
  difficulty: 'medium',
};

export const craftedControlPillRecipes = [
  craftedControlPillRecipeI,
  craftedControlPillRecipeII,
  craftedControlPillRecipeIII,
  craftedControlPillRecipeIV,
  craftedControlPillRecipeV,
  craftedControlPillRecipeVI,
];
