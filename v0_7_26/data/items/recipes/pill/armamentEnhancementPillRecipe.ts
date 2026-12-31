import { RecipeItem } from '../../../../types/item';

import icon from '../../../../assets/item/recipe/pillRecipe.png';
import { greaterSpiritGrass, lesserSpiritGrass } from '../../material/spiritGrass';
import { flaringYangBud } from '../../material/flaringYangBud';
import {
  armamentEnhancementPillMap,
  armamentEnhancementPillPlusMap,
  armamentEnhancementPillSMap,
} from '../../pills/combatPills/armamentEnhancementPill';
import { trueflameOrchid } from '../../material/trueflameOrchid';
import { spiritFlameGrass } from '../../material/spiritFlameGrass';
import { crimsonDewFlower } from '../../material/crimsonDewFlower';
import { stillnessThorn } from '../../material/stillnessThorn';
import { furyDistillation } from '../../material/distillations';
import { vividClawAsh } from '../../material/refinedMonsterParts';
import { livingSpiritGrass } from '../../material/spiritGrass';

export const armamentEnhancementPillRecipeBodyForging: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...armamentEnhancementPillMap.bodyForging, stacks: 5 },
  perfectItem: { ...armamentEnhancementPillPlusMap.bodyForging, stacks: 5 },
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
  name: 'Armament Enhancement Pill (I) Recipe',
  description:
    'The recipe for an Armament Enhancement Pill suitable for a Body Forging cultivator.',
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'bodyForging',
  realmProgress: 'Middle',
  difficulty: 'easy',
};

export const armamentEnhancementPillIIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...armamentEnhancementPillMap.meridianOpening, stacks: 5 },
  perfectItem: { ...armamentEnhancementPillPlusMap.meridianOpening, stacks: 5 },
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
  name: 'Armament Enhancement Pill (II) Recipe',
  description:
    'The recipe for an Armament Enhancement Pill suitable for a Meridian Opening cultivator.',
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'meridianOpening',
  realmProgress: 'Middle',
  difficulty: 'easy',
};

export const armamentEnhancementPillIIIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...armamentEnhancementPillMap.qiCondensation, stacks: 5 },
  perfectItem: { ...armamentEnhancementPillPlusMap.qiCondensation, stacks: 5 },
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
  name: 'Armament Enhancement Pill (III) Recipe',
  description:
    'The recipe for an Armament Enhancement Pill suitable for a Qi Condensation cultivator.',
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'qiCondensation',
  realmProgress: 'Middle',
  difficulty: 'easy',
};

export const armamentEnhancementPillIVRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...armamentEnhancementPillMap.coreFormation, stacks: 5 },
  perfectItem: { ...armamentEnhancementPillPlusMap.coreFormation, stacks: 5 },
  sublimeItem: { ...armamentEnhancementPillSMap.coreFormation, stacks: 5 },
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
  name: 'Armament Enhancement Pill (IV) Recipe',
  description:
    'The recipe for an Armament Enhancement Pill suitable for a Core Formation cultivator.',
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'coreFormation',
  realmProgress: 'Middle',
  difficulty: 'easy',
};

export const armamentEnhancementPillVRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...armamentEnhancementPillMap.pillarCreation, stacks: 5 },
  perfectItem: { ...armamentEnhancementPillPlusMap.pillarCreation, stacks: 5 },
  sublimeItem: { ...armamentEnhancementPillSMap.pillarCreation, stacks: 5 },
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
  name: 'Armament Enhancement Pill (V) Recipe',
  description:
    'The recipe for an Armament Enhancement Pill suitable for a Pillar Creation cultivator.',
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'pillarCreation',
  realmProgress: 'Middle',
  difficulty: 'easy',
};

export const armamentEnhancementPillVIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...armamentEnhancementPillMap.lifeFlourishing, stacks: 5 },
  perfectItem: { ...armamentEnhancementPillPlusMap.lifeFlourishing, stacks: 5 },
  sublimeItem: { ...armamentEnhancementPillSMap.lifeFlourishing, stacks: 5 },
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
  name: 'Armament Enhancement Pill (VI) Recipe',
  description:
    'The recipe for an Armament Enhancement Pill suitable for a Life Flourishing cultivator.',
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'lifeFlourishing',
  realmProgress: 'Middle',
  difficulty: 'medium',
};

export const armamentEnhancementPillRecipes = [
  armamentEnhancementPillRecipeBodyForging,
  armamentEnhancementPillIIRecipe,
  armamentEnhancementPillIIIRecipe,
  armamentEnhancementPillIVRecipe,
  armamentEnhancementPillVRecipe,
  armamentEnhancementPillVIRecipe,
];
