import { RecipeItem } from '../../../../types/item';

import icon from '../../../../assets/item/recipe/pillRecipe.png';
import { greaterSpiritGrass, lesserSpiritGrass } from '../../material/spiritGrass';
import { lesserYuheHerb, yuheHerb } from '../../material/yuheHerb';
import { regenPillMap, regenPillPlusMap, regenPillSMap } from '../../pills/combatPills/regenPill';
import { jiankangDistillation } from '../../material/jiankang';
import { celestialBlossom } from '../../material/celestialBlossom';
import { spiritFlameGrass } from '../../material/spiritFlameGrass';
import { stillnessThorn } from '../../material/stillnessThorn';
import { fleshweavingDistillation } from '../../material/distillations';
import { vividBoneAsh } from '../../material/refinedMonsterParts';
import { deeppressThorn } from '../../material/deeppressThorn';

export const regenPillRecipeI: RecipeItem = {
  kind: 'recipe',
  name: `${regenPillMap.bodyForging.name} Recipe`,
  description: 'The recipe for a Regeneration Pill suitable for a Body Forging cultivator.',
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'bodyForging',
  baseItem: { ...regenPillMap.bodyForging, stacks: 5 },
  perfectItem: { ...regenPillPlusMap.bodyForging, stacks: 5 },
  ingredients: [
    {
      item: lesserSpiritGrass,
      quantity: 5,
    },
    {
      item: lesserYuheHerb,
      quantity: 1,
    },
  ],
  realmProgress: 'Early',
  difficulty: 'hard',
};

export const regenPillRecipeII: RecipeItem = {
  kind: 'recipe',
  name: `${regenPillMap.meridianOpening.name} Recipe`,
  description: 'The recipe for a Regeneration Pill suitable for a Meridian Opening cultivator.',
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'meridianOpening',
  baseItem: { ...regenPillMap.meridianOpening, stacks: 5 },
  perfectItem: { ...regenPillPlusMap.meridianOpening, stacks: 5 },
  ingredients: [
    {
      item: lesserSpiritGrass,
      quantity: 7,
    },
    {
      item: yuheHerb,
      quantity: 1,
    },
  ],
  realmProgress: 'Early',
  difficulty: 'hard',
};

export const regenPillRecipeIII: RecipeItem = {
  kind: 'recipe',
  name: `${regenPillMap.qiCondensation.name} Recipe`,
  description: 'The recipe for a Regeneration Pill suitable for a Qi Condensation cultivator.',
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'qiCondensation',
  baseItem: { ...regenPillMap.qiCondensation, stacks: 5 },
  perfectItem: { ...regenPillPlusMap.qiCondensation, stacks: 5 },
  ingredients: [
    {
      item: greaterSpiritGrass,
      quantity: 5,
    },
    {
      item: jiankangDistillation,
      quantity: 1,
    },
  ],
  realmProgress: 'Early',
  difficulty: 'hard',
};

export const regenPillRecipeIV: RecipeItem = {
  kind: 'recipe',
  name: `${regenPillMap.coreFormation.name} Recipe`,
  description: 'The recipe for a Regeneration Pill suitable for a Core Formation cultivator.',
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'coreFormation',
  baseItem: { ...regenPillMap.coreFormation, stacks: 5 },
  perfectItem: { ...regenPillPlusMap.coreFormation, stacks: 5 },
  sublimeItem: { ...regenPillSMap.coreFormation, stacks: 5 },
  ingredients: [
    {
      item: spiritFlameGrass,
      quantity: 5,
    },
    {
      item: celestialBlossom,
      quantity: 1,
    },
  ],
  realmProgress: 'Early',
  difficulty: 'hard',
};

export const regenPillRecipeV: RecipeItem = {
  kind: 'recipe',
  name: `${regenPillMap.pillarCreation.name} Recipe`,
  description: 'The recipe for a Regeneration Pill suitable for a Pillar Creation cultivator.',
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'pillarCreation',
  baseItem: { ...regenPillMap.pillarCreation, stacks: 5 },
  perfectItem: { ...regenPillPlusMap.pillarCreation, stacks: 5 },
  sublimeItem: { ...regenPillSMap.pillarCreation, stacks: 5 },
  ingredients: [
    {
      item: fleshweavingDistillation,
      quantity: 2,
    },
    {
      item: stillnessThorn,
      quantity: 1,
    },
  ],
  realmProgress: 'Early',
  difficulty: 'hard',
};

export const regenPillRecipeVI: RecipeItem = {
  kind: 'recipe',
  name: `${regenPillMap.lifeFlourishing.name} Recipe`,
  description: 'The recipe for a Regeneration Pill suitable for a Life Flourishing cultivator.',
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'lifeFlourishing',
  baseItem: { ...regenPillMap.lifeFlourishing, stacks: 5 },
  perfectItem: { ...regenPillPlusMap.lifeFlourishing, stacks: 5 },
  sublimeItem: { ...regenPillSMap.lifeFlourishing, stacks: 5 },
  ingredients: [
    {
      item: vividBoneAsh,
      quantity: 2,
    },
    {
      item: deeppressThorn,
      quantity: 1,
    },
  ],
  realmProgress: 'Early',
  difficulty: 'hard',
};

export const regenPillRecipes = [
  regenPillRecipeI,
  regenPillRecipeII,
  regenPillRecipeIII,
  regenPillRecipeIV,
  regenPillRecipeV,
  regenPillRecipeVI,
];
