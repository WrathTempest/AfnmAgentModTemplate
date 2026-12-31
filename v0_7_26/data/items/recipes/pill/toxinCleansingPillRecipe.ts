import icon from '../../../../assets/item/recipe/pillRecipe.png';
import { RecipeItem } from '../../../../types';
import { burningBlood } from '../../material/burningBlood';
import { etherealHerb } from '../../material/etherealHerb';
import { vividBoneAsh } from '../../material/refinedMonsterParts';
import { lesserShuiBlossom, shuiBlossom } from '../../material/shuiBlossom';
import { spiritFlameGrass } from '../../material/spiritFlameGrass';
import {
  greaterSpiritGrass,
  infusedSpiritGrass,
  lesserSpiritGrass,
} from '../../material/spiritGrass';
import { starfireOrchid } from '../../material/starfireOrchid';
import { stillnessThorn } from '../../material/stillnessThorn';
import { trueflameOrchid } from '../../material/trueflameOrchid';
import {
  toxinCleansingPillMap,
  toxinCleansingPillPlusMap,
  toxinCleansingPillSMap,
} from '../../pills/craftingPills/toxinCleansingPill';

export const toxinCleansingPillRecipeI: RecipeItem = {
  kind: 'recipe',
  name: `${toxinCleansingPillMap.bodyForging.name} Recipe`,
  description: `The recipe for a ${toxinCleansingPillMap.bodyForging.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'bodyForging',
  baseItem: { ...toxinCleansingPillMap.bodyForging, stacks: 3 },
  perfectItem: { ...toxinCleansingPillPlusMap.bodyForging, stacks: 3 },
  ingredients: [
    {
      item: lesserShuiBlossom,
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

export const toxinCleansingPillRecipeII: RecipeItem = {
  kind: 'recipe',
  name: `${toxinCleansingPillMap.meridianOpening.name} Recipe`,
  description: `The recipe for a ${toxinCleansingPillMap.meridianOpening.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'meridianOpening',
  baseItem: { ...toxinCleansingPillMap.meridianOpening, stacks: 3 },
  perfectItem: { ...toxinCleansingPillPlusMap.meridianOpening, stacks: 3 },
  ingredients: [
    {
      item: shuiBlossom,
      quantity: 3,
    },
    {
      item: burningBlood,
      quantity: 1,
    },
  ],
  realmProgress: 'Middle',
  difficulty: 'medium',
};

export const toxinCleansingPillRecipeIII: RecipeItem = {
  kind: 'recipe',
  name: `${toxinCleansingPillMap.qiCondensation.name} Recipe`,
  description: `The recipe for a ${toxinCleansingPillMap.qiCondensation.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'qiCondensation',
  baseItem: { ...toxinCleansingPillMap.qiCondensation, stacks: 3 },
  perfectItem: { ...toxinCleansingPillPlusMap.qiCondensation, stacks: 3 },
  ingredients: [
    {
      item: shuiBlossom,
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

export const toxinCleansingPillRecipeIV: RecipeItem = {
  kind: 'recipe',
  name: `${toxinCleansingPillMap.coreFormation.name} Recipe`,
  description: `The recipe for a ${toxinCleansingPillMap.coreFormation.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'coreFormation',
  baseItem: { ...toxinCleansingPillMap.coreFormation, stacks: 3 },
  perfectItem: { ...toxinCleansingPillPlusMap.coreFormation, stacks: 3 },
  sublimeItem: { ...toxinCleansingPillSMap.coreFormation, stacks: 3 },
  ingredients: [
    {
      item: etherealHerb,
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

export const toxinCleansingPillRecipeV: RecipeItem = {
  kind: 'recipe',
  name: `${toxinCleansingPillMap.pillarCreation.name} Recipe`,
  description: `The recipe for a ${toxinCleansingPillMap.pillarCreation.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'pillarCreation',
  baseItem: { ...toxinCleansingPillMap.pillarCreation, stacks: 3 },
  perfectItem: { ...toxinCleansingPillPlusMap.pillarCreation, stacks: 3 },
  sublimeItem: { ...toxinCleansingPillSMap.pillarCreation, stacks: 3 },
  ingredients: [
    {
      item: stillnessThorn,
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

export const toxinCleansingPillRecipeVI: RecipeItem = {
  kind: 'recipe',
  name: `${toxinCleansingPillMap.lifeFlourishing.name} Recipe`,
  description: `The recipe for a ${toxinCleansingPillMap.lifeFlourishing.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'lifeFlourishing',
  baseItem: { ...toxinCleansingPillMap.lifeFlourishing, stacks: 3 },
  perfectItem: { ...toxinCleansingPillPlusMap.lifeFlourishing, stacks: 3 },
  sublimeItem: { ...toxinCleansingPillSMap.lifeFlourishing, stacks: 3 },
  ingredients: [
    {
      item: starfireOrchid,
      quantity: 1,
    },
    {
      item: vividBoneAsh,
      quantity: 2,
    },
  ],
  realmProgress: 'Middle',
  difficulty: 'medium',
};

export const toxinCleansingPillRecipes = [
  toxinCleansingPillRecipeI,
  toxinCleansingPillRecipeII,
  toxinCleansingPillRecipeIII,
  toxinCleansingPillRecipeIV,
  toxinCleansingPillRecipeV,
  toxinCleansingPillRecipeVI,
];
