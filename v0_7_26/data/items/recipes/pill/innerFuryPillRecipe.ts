import { RecipeItem } from '../../../../types/item';

import icon from '../../../../assets/item/recipe/pillRecipe.png';
import { greaterSpiritGrass, lesserSpiritGrass } from '../../material/spiritGrass';
import { flaringYangBud } from '../../material/flaringYangBud';
import {
  innerFuryPillMap,
  innerFuryPillPlusMap,
  innerFuryPillSMap,
} from '../../pills/combatPills/innerFuryPill';
import { trueflameOrchid } from '../../material/trueflameOrchid';
import { spiritFlameGrass } from '../../material/spiritFlameGrass';
import { crimsonDewFlower } from '../../material/crimsonDewFlower';
import { stillnessThorn } from '../../material/stillnessThorn';
import { furyDistillation } from '../../material/distillations';
import { vividClawAsh } from '../../material/refinedMonsterParts';
import { livingSpiritGrass } from '../../material/spiritGrass';

export const innerFuryPillRecipeBodyForging: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...innerFuryPillMap.bodyForging, stacks: 5 },
  perfectItem: { ...innerFuryPillPlusMap.bodyForging, stacks: 5 },
  ingredients: [
    {
      item: lesserSpiritGrass,
      quantity: 5,
    },
    {
      item: flaringYangBud,
      quantity: 1,
    },
  ],
  name: 'Inner Fury Pill (I) Recipe',
  description: 'The recipe for an Inner Fury Pill suitable for a Body Forging cultivator.',
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'bodyForging',
  realmProgress: 'Middle',
  difficulty: 'easy',
};

export const innerFuryPillIIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...innerFuryPillMap.meridianOpening, stacks: 5 },
  perfectItem: { ...innerFuryPillPlusMap.meridianOpening, stacks: 5 },
  ingredients: [
    {
      item: lesserSpiritGrass,
      quantity: 8,
    },
    {
      item: flaringYangBud,
      quantity: 6,
    },
  ],
  name: 'Inner Fury Pill (II) Recipe',
  description: 'The recipe for an Inner Fury Pill suitable for a Meridian Opening cultivator.',
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'meridianOpening',
  realmProgress: 'Middle',
  difficulty: 'easy',
};

export const innerFuryPillIIIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...innerFuryPillMap.qiCondensation, stacks: 5 },
  perfectItem: { ...innerFuryPillPlusMap.qiCondensation, stacks: 5 },
  ingredients: [
    {
      item: greaterSpiritGrass,
      quantity: 5,
    },
    {
      item: trueflameOrchid,
      quantity: 1,
    },
  ],
  name: 'Inner Fury Pill (III) Recipe',
  description: 'The recipe for an Inner Fury Pill suitable for a Qi Condensation cultivator.',
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'qiCondensation',
  realmProgress: 'Middle',
  difficulty: 'easy',
};

export const innerFuryPillIVRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...innerFuryPillMap.coreFormation, stacks: 5 },
  perfectItem: { ...innerFuryPillPlusMap.coreFormation, stacks: 5 },
  sublimeItem: { ...innerFuryPillSMap.coreFormation, stacks: 5 },
  ingredients: [
    {
      item: spiritFlameGrass,
      quantity: 5,
    },
    {
      item: crimsonDewFlower,
      quantity: 1,
    },
  ],
  name: 'Inner Fury Pill (IV) Recipe',
  description: 'The recipe for an Inner Fury Pill suitable for a Core Formation cultivator.',
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'coreFormation',
  realmProgress: 'Middle',
  difficulty: 'easy',
};

export const innerFuryPillVRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...innerFuryPillMap.pillarCreation, stacks: 5 },
  perfectItem: { ...innerFuryPillPlusMap.pillarCreation, stacks: 5 },
  sublimeItem: { ...innerFuryPillSMap.pillarCreation, stacks: 5 },
  ingredients: [
    {
      item: furyDistillation,
      quantity: 2,
    },
    {
      item: stillnessThorn,
      quantity: 1,
    },
  ],
  name: 'Inner Fury Pill (V) Recipe',
  description: 'The recipe for an Inner Fury Pill suitable for a Pillar Creation cultivator.',
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'pillarCreation',
  realmProgress: 'Middle',
  difficulty: 'easy',
};

export const innerFuryPillVIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...innerFuryPillMap.lifeFlourishing, stacks: 5 },
  perfectItem: { ...innerFuryPillPlusMap.lifeFlourishing, stacks: 5 },
  sublimeItem: { ...innerFuryPillSMap.lifeFlourishing, stacks: 5 },
  ingredients: [
    {
      item: livingSpiritGrass,
      quantity: 2,
    },
    {
      item: vividClawAsh,
      quantity: 2,
    },
  ],
  name: 'Inner Fury Pill (VI) Recipe',
  description: 'The recipe for an Inner Fury Pill suitable for a Life Flourishing cultivator.',
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'lifeFlourishing',
  realmProgress: 'Middle',
  difficulty: 'medium',
};

export const innerFuryPillRecipes = [
  innerFuryPillRecipeBodyForging,
  innerFuryPillIIRecipe,
  innerFuryPillIIIRecipe,
  innerFuryPillIVRecipe,
  innerFuryPillVRecipe,
  innerFuryPillVIRecipe,
];
