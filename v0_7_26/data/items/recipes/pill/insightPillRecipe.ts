import {
  insightPillMap,
  insightPillPlusMap,
  insightPillSMap,
} from '../../pills/craftingPills/insightPill';
import icon from '../../../../assets/item/recipe/pillRecipe.png';
import { RecipeItem } from '../../../../types';
import {
  greaterSpiritGrass,
  infusedSpiritGrass,
  lesserSpiritGrass,
} from '../../material/spiritGrass';
import { spiritFlameGrass } from '../../material/spiritFlameGrass';
import { crystallizedQi } from '../../material/crystallizedQi';
import { lesserYuheHerb, yuheHerb } from '../../material/yuheHerb';
import { distillationVialIII, distillationVialIV } from '../../material/distillationVial';
import { stillnessThorn } from '../../material/stillnessThorn';
import { vividBoneAsh } from '../../material/refinedMonsterParts';
import { deeppressThorn } from '../../material/deeppressThorn';

export const insightPillRecipeI: RecipeItem = {
  kind: 'recipe',
  name: `${insightPillMap.bodyForging.name} Recipe`,
  description: `The recipe for a ${insightPillMap.bodyForging.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'bodyForging',
  baseItem: { ...insightPillMap.bodyForging, stacks: 3 },
  perfectItem: { ...insightPillPlusMap.bodyForging, stacks: 3 },
  ingredients: [
    {
      item: lesserYuheHerb,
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

export const insightPillRecipeII: RecipeItem = {
  kind: 'recipe',
  name: `${insightPillMap.meridianOpening.name} Recipe`,
  description: `The recipe for a ${insightPillMap.meridianOpening.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'meridianOpening',
  baseItem: { ...insightPillMap.meridianOpening, stacks: 3 },
  perfectItem: { ...insightPillPlusMap.meridianOpening, stacks: 3 },
  ingredients: [
    {
      item: yuheHerb,
      quantity: 2,
    },
    {
      item: crystallizedQi,
      quantity: 1,
    },
  ],
  realmProgress: 'Middle',
  difficulty: 'medium',
};

export const insightPillRecipeIII: RecipeItem = {
  kind: 'recipe',
  name: `${insightPillMap.qiCondensation.name} Recipe`,
  description: `The recipe for a ${insightPillMap.qiCondensation.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'qiCondensation',
  baseItem: { ...insightPillMap.qiCondensation, stacks: 3 },
  perfectItem: { ...insightPillPlusMap.qiCondensation, stacks: 3 },
  ingredients: [
    {
      item: yuheHerb,
      quantity: 4,
    },
    {
      item: greaterSpiritGrass,
      quantity: 2,
    },
    {
      item: distillationVialIII,
      quantity: 2,
    },
  ],
  realmProgress: 'Middle',
  difficulty: 'medium',
};

export const insightPillRecipeIV: RecipeItem = {
  kind: 'recipe',
  name: `${insightPillMap.coreFormation.name} Recipe`,
  description: `The recipe for a ${insightPillMap.coreFormation.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'coreFormation',
  baseItem: { ...insightPillMap.coreFormation, stacks: 3 },
  perfectItem: { ...insightPillPlusMap.coreFormation, stacks: 3 },
  sublimeItem: { ...insightPillSMap.coreFormation, stacks: 3 },
  ingredients: [
    {
      item: distillationVialIV,
      quantity: 2,
    },
    {
      item: spiritFlameGrass,
      quantity: 3,
    },
  ],
  realmProgress: 'Middle',
  difficulty: 'medium',
};

export const insightPillRecipeV: RecipeItem = {
  kind: 'recipe',
  name: `${insightPillMap.pillarCreation.name} Recipe`,
  description: `The recipe for a ${insightPillMap.pillarCreation.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'pillarCreation',
  baseItem: { ...insightPillMap.pillarCreation, stacks: 3 },
  perfectItem: { ...insightPillPlusMap.pillarCreation, stacks: 3 },
  sublimeItem: { ...insightPillSMap.pillarCreation, stacks: 3 },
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

export const insightPillRecipeVI: RecipeItem = {
  kind: 'recipe',
  name: `${insightPillMap.lifeFlourishing.name} Recipe`,
  description: `The recipe for a ${insightPillMap.lifeFlourishing.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'lifeFlourishing',
  baseItem: { ...insightPillMap.lifeFlourishing, stacks: 3 },
  perfectItem: { ...insightPillPlusMap.lifeFlourishing, stacks: 3 },
  sublimeItem: { ...insightPillSMap.lifeFlourishing, stacks: 3 },
  ingredients: [
    {
      item: deeppressThorn,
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

export const insightPillRecipes = [
  insightPillRecipeI,
  insightPillRecipeII,
  insightPillRecipeIII,
  insightPillRecipeIV,
  insightPillRecipeV,
  insightPillRecipeVI,
];
