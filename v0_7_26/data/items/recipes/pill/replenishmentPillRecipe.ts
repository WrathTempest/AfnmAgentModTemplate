import { RecipeItem } from '../../../../types/item';

import icon from '../../../../assets/item/recipe/pillRecipe.png';
import { greaterSpiritGrass, lesserSpiritGrass } from '../../material/spiritGrass';
import { lesserYuheHerb, yuheHerb } from '../../material/yuheHerb';
import { jiankangDistillation } from '../../material/jiankang';
import { celestialBlossom } from '../../material/celestialBlossom';
import { spiritFlameGrass } from '../../material/spiritFlameGrass';
import { stillnessThorn } from '../../material/stillnessThorn';
import { fleshweavingDistillation } from '../../material/distillations';
import {
  replenishmentPillMap,
  replenishmentPillPlusMap,
  replenishmentPillSMap,
} from '../../pills/combatPills/barrierRegenPill';
import { vividBoneAsh } from '../../material/refinedMonsterParts';
import { deeppressThorn } from '../../material/deeppressThorn';

export const replenishmentPillRecipeI: RecipeItem = {
  kind: 'recipe',
  name: `${replenishmentPillMap.bodyForging.name} Recipe`,
  description: 'The recipe for a Replenishment Pill suitable for a Body Forging cultivator.',
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'bodyForging',
  baseItem: { ...replenishmentPillMap.bodyForging, stacks: 5 },
  perfectItem: { ...replenishmentPillPlusMap.bodyForging, stacks: 5 },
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

export const replenishmentPillRecipeII: RecipeItem = {
  kind: 'recipe',
  name: `${replenishmentPillMap.meridianOpening.name} Recipe`,
  description: 'The recipe for a Replenishment Pill suitable for a Meridian Opening cultivator.',
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'meridianOpening',
  baseItem: { ...replenishmentPillMap.meridianOpening, stacks: 5 },
  perfectItem: { ...replenishmentPillPlusMap.meridianOpening, stacks: 5 },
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

export const replenishmentPillRecipeIII: RecipeItem = {
  kind: 'recipe',
  name: `${replenishmentPillMap.qiCondensation.name} Recipe`,
  description: 'The recipe for a Replenishment Pill suitable for a Qi Condensation cultivator.',
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'qiCondensation',
  baseItem: { ...replenishmentPillMap.qiCondensation, stacks: 5 },
  perfectItem: { ...replenishmentPillPlusMap.qiCondensation, stacks: 5 },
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

export const replenishmentPillRecipeIV: RecipeItem = {
  kind: 'recipe',
  name: `${replenishmentPillMap.coreFormation.name} Recipe`,
  description: 'The recipe for a Replenishment Pill suitable for a Core Formation cultivator.',
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'coreFormation',
  baseItem: { ...replenishmentPillMap.coreFormation, stacks: 5 },
  perfectItem: { ...replenishmentPillPlusMap.coreFormation, stacks: 5 },
  sublimeItem: { ...replenishmentPillSMap.coreFormation, stacks: 5 },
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

export const replenishmentPillRecipeV: RecipeItem = {
  kind: 'recipe',
  name: `${replenishmentPillMap.pillarCreation.name} Recipe`,
  description: 'The recipe for a Replenishment Pill suitable for a Pillar Creation cultivator.',
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'pillarCreation',
  baseItem: { ...replenishmentPillMap.pillarCreation, stacks: 5 },
  perfectItem: { ...replenishmentPillPlusMap.pillarCreation, stacks: 5 },
  sublimeItem: { ...replenishmentPillSMap.pillarCreation, stacks: 5 },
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

export const replenishmentPillRecipeVI: RecipeItem = {
  kind: 'recipe',
  name: `${replenishmentPillMap.lifeFlourishing.name} Recipe`,
  description: 'The recipe for a Replenishment Pill suitable for a Life Flourishing cultivator.',
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'lifeFlourishing',
  baseItem: { ...replenishmentPillMap.lifeFlourishing, stacks: 5 },
  perfectItem: { ...replenishmentPillPlusMap.lifeFlourishing, stacks: 5 },
  sublimeItem: { ...replenishmentPillSMap.lifeFlourishing, stacks: 5 },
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

export const replenishmentPillRecipes = [
  replenishmentPillRecipeI,
  replenishmentPillRecipeII,
  replenishmentPillRecipeIII,
  replenishmentPillRecipeIV,
  replenishmentPillRecipeV,
  replenishmentPillRecipeVI,
];
