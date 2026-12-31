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
  toxinExpellingPillMap,
  toxinExpellingPillPlusMap,
  toxinExpellingPillSMap,
} from '../../pills/combatPills/toxinExpellingPill';

export const toxinExpellingPillRecipeI: RecipeItem = {
  kind: 'recipe',
  name: `${toxinExpellingPillMap.bodyForging.name} Recipe`,
  description: `The recipe for a ${toxinExpellingPillMap.bodyForging.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'bodyForging',
  baseItem: { ...toxinExpellingPillMap.bodyForging, stacks: 3 },
  perfectItem: { ...toxinExpellingPillPlusMap.bodyForging, stacks: 3 },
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

export const toxinExpellingPillRecipeII: RecipeItem = {
  kind: 'recipe',
  name: `${toxinExpellingPillMap.meridianOpening.name} Recipe`,
  description: `The recipe for a ${toxinExpellingPillMap.meridianOpening.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'meridianOpening',
  baseItem: { ...toxinExpellingPillMap.meridianOpening, stacks: 3 },
  perfectItem: { ...toxinExpellingPillPlusMap.meridianOpening, stacks: 3 },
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

export const toxinExpellingPillRecipeIII: RecipeItem = {
  kind: 'recipe',
  name: `${toxinExpellingPillMap.qiCondensation.name} Recipe`,
  description: `The recipe for a ${toxinExpellingPillMap.qiCondensation.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'qiCondensation',
  baseItem: { ...toxinExpellingPillMap.qiCondensation, stacks: 3 },
  perfectItem: { ...toxinExpellingPillPlusMap.qiCondensation, stacks: 3 },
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

export const toxinExpellingPillRecipeIV: RecipeItem = {
  kind: 'recipe',
  name: `${toxinExpellingPillMap.coreFormation.name} Recipe`,
  description: `The recipe for a ${toxinExpellingPillMap.coreFormation.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'coreFormation',
  baseItem: { ...toxinExpellingPillMap.coreFormation, stacks: 3 },
  perfectItem: { ...toxinExpellingPillPlusMap.coreFormation, stacks: 3 },
  sublimeItem: { ...toxinExpellingPillSMap.coreFormation, stacks: 3 },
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

export const toxinExpellingPillRecipeV: RecipeItem = {
  kind: 'recipe',
  name: `${toxinExpellingPillMap.pillarCreation.name} Recipe`,
  description: `The recipe for a ${toxinExpellingPillMap.pillarCreation.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'pillarCreation',
  baseItem: { ...toxinExpellingPillMap.pillarCreation, stacks: 3 },
  perfectItem: { ...toxinExpellingPillPlusMap.pillarCreation, stacks: 3 },
  sublimeItem: { ...toxinExpellingPillSMap.pillarCreation, stacks: 3 },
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

export const toxinExpellingPillRecipeVI: RecipeItem = {
  kind: 'recipe',
  name: `${toxinExpellingPillMap.lifeFlourishing.name} Recipe`,
  description: `The recipe for a ${toxinExpellingPillMap.lifeFlourishing.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'lifeFlourishing',
  baseItem: { ...toxinExpellingPillMap.lifeFlourishing, stacks: 3 },
  perfectItem: { ...toxinExpellingPillPlusMap.lifeFlourishing, stacks: 3 },
  sublimeItem: { ...toxinExpellingPillSMap.lifeFlourishing, stacks: 3 },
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

export const toxinExpellingPillRecipes = [
  toxinExpellingPillRecipeI,
  toxinExpellingPillRecipeII,
  toxinExpellingPillRecipeIII,
  toxinExpellingPillRecipeIV,
  toxinExpellingPillRecipeV,
  toxinExpellingPillRecipeVI,
];
