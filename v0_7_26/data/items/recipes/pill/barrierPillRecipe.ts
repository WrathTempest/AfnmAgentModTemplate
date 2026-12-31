import { RecipeItem } from '../../../../types/item';

import icon from '../../../../assets/item/recipe/pillRecipe.png';
import {
  greaterSpiritGrass,
  infusedSpiritGrass,
  lesserSpiritGrass,
} from '../../material/spiritGrass';
import {
  barrierPillMap,
  barrierPillPlusMap,
  barrierPillSMap,
} from '../../pills/combatPills/barrierPill';
import { jiankangDistillation } from '../../material/jiankang';
import { spiritFlameGrass } from '../../material/spiritFlameGrass';
import { celestialBlossom } from '../../material/celestialBlossom';
import { aegisDistillation, furyDistillation } from '../../material/distillations';
import { vividBoneAsh, vividScaleAsh } from '../../material/refinedMonsterParts';
import { livingSpiritGrass } from '../../material/spiritGrass';
import { lesserShuiBlossom, shuiBlossom } from '../../material/shuiBlossom';

export const barrierPillRecipeI: RecipeItem = {
  kind: 'recipe',
  name: 'Barrier Pill (I) Recipe',
  description: 'The recipe for a Barrier Pill suitable for a Body Forging cultivator.',
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'bodyForging',
  baseItem: { ...barrierPillMap.bodyForging, stacks: 5 },
  perfectItem: { ...barrierPillPlusMap.bodyForging, stacks: 5 },
  ingredients: [
    {
      item: lesserSpiritGrass,
      quantity: 5,
    },
    {
      item: lesserShuiBlossom,
      quantity: 1,
    },
  ],
  realmProgress: 'Middle',
  difficulty: 'medium',
};

export const barrierPillRecipeII: RecipeItem = {
  kind: 'recipe',
  name: 'Barrier Pill (II) Recipe',
  description: 'The recipe for a Barrier Pill suitable for a Meridian Opening cultivator.',
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'meridianOpening',
  baseItem: { ...barrierPillMap.meridianOpening, stacks: 5 },
  perfectItem: { ...barrierPillPlusMap.meridianOpening, stacks: 5 },
  ingredients: [
    {
      item: lesserSpiritGrass,
      quantity: 7,
    },
    {
      item: shuiBlossom,
      quantity: 1,
    },
  ],
  realmProgress: 'Middle',
  difficulty: 'medium',
};

export const barrierPillRecipeIII: RecipeItem = {
  kind: 'recipe',
  name: 'Barrier Pill (III) Recipe',
  description: 'The recipe for a barrier Pill suitable for a Qi Condensation cultivator.',
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'qiCondensation',
  baseItem: { ...barrierPillMap.qiCondensation, stacks: 5 },
  perfectItem: { ...barrierPillPlusMap.qiCondensation, stacks: 5 },
  ingredients: [
    {
      item: greaterSpiritGrass,
      quantity: 4,
    },
    {
      item: jiankangDistillation,
      quantity: 1,
    },
  ],
  realmProgress: 'Middle',
  difficulty: 'medium',
};

export const barrierPillRecipeIV: RecipeItem = {
  kind: 'recipe',
  name: 'Barrier Pill (IV) Recipe',
  description: 'The recipe for a barrier Pill suitable for a Core Formation cultivator.',
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'coreFormation',
  baseItem: { ...barrierPillMap.coreFormation, stacks: 5 },
  perfectItem: { ...barrierPillPlusMap.coreFormation, stacks: 5 },
  sublimeItem: { ...barrierPillSMap.coreFormation, stacks: 5 },
  ingredients: [
    {
      item: spiritFlameGrass,
      quantity: 4,
    },
    {
      item: celestialBlossom,
      quantity: 1,
    },
  ],
  realmProgress: 'Middle',
  difficulty: 'medium',
};

export const barrierPillRecipeV: RecipeItem = {
  kind: 'recipe',
  name: 'Barrier Pill (V) Recipe',
  description: 'The recipe for a barrier Pill suitable for a Pillar Creation cultivator.',
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'pillarCreation',
  baseItem: { ...barrierPillMap.pillarCreation, stacks: 5 },
  perfectItem: { ...barrierPillPlusMap.pillarCreation, stacks: 5 },
  sublimeItem: { ...barrierPillSMap.pillarCreation, stacks: 5 },
  ingredients: [
    {
      item: infusedSpiritGrass,
      quantity: 4,
    },
    {
      item: aegisDistillation,
      quantity: 1,
    },
    {
      item: furyDistillation,
      quantity: 1,
    },
  ],
  realmProgress: 'Middle',
  difficulty: 'medium',
};

export const barrierPillRecipeVI: RecipeItem = {
  kind: 'recipe',
  name: 'Barrier Pill (VI) Recipe',
  description: 'The recipe for a barrier Pill suitable for a Life Flourishing cultivator.',
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'lifeFlourishing',
  baseItem: { ...barrierPillMap.lifeFlourishing, stacks: 5 },
  perfectItem: { ...barrierPillPlusMap.lifeFlourishing, stacks: 5 },
  sublimeItem: { ...barrierPillSMap.lifeFlourishing, stacks: 5 },
  ingredients: [
    {
      item: livingSpiritGrass,
      quantity: 4,
    },
    {
      item: vividScaleAsh,
      quantity: 1,
    },
    {
      item: vividBoneAsh,
      quantity: 1,
    },
  ],
  realmProgress: 'Middle',
  difficulty: 'medium',
};

export const barrierPillRecipes = [
  barrierPillRecipeI,
  barrierPillRecipeII,
  barrierPillRecipeIII,
  barrierPillRecipeIV,
  barrierPillRecipeV,
  barrierPillRecipeVI,
];
