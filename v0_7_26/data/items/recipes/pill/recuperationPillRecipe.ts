import { RecipeItem } from '../../../../types/item';

import icon from '../../../../assets/item/recipe/pillRecipe.png';
import { lesserShuiBlossom, shuiBlossom } from '../../material/shuiBlossom';
import { greaterSpiritGrass, lesserSpiritGrass } from '../../material/spiritGrass';
import { recuperationPillMap } from '../../pills/recuperationPill';
import { jiankangDistillation } from '../../material/jiankang';
import { spiritFlameGrass } from '../../material/spiritFlameGrass';
import { celestialBlossom } from '../../material/celestialBlossom';
import { fleshweavingDistillation } from '../../material/distillations';
import { vividBoneAsh } from '../../material/refinedMonsterParts';
import { livingSpiritGrass } from '../../material/spiritGrass';

export const recuperationPillRecipeBodyForging: RecipeItem = {
  kind: 'recipe',
  name: 'Recuperation Pill (I) Recipe',
  description: 'The recipe for a Recuperation Pill suitable for a Body Forging cultivator.',
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'bodyForging',
  baseItem: { ...recuperationPillMap.bodyForging, stacks: 5 },
  perfectItem: { ...recuperationPillMap.bodyForging, stacks: 10 },
  ingredients: [
    {
      item: lesserSpiritGrass,
      quantity: 3,
    },
    {
      item: lesserShuiBlossom,
      quantity: 1,
    },
  ],
  realmProgress: 'Early',
  difficulty: 'easy',
};

export const recuperationPillRecipeMeridianOpening: RecipeItem = {
  kind: 'recipe',
  name: 'Recuperation Pill (II) Recipe',
  description: 'The recipe for a Recuperation Pill suitable for a Meridian Opening cultivator.',
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'meridianOpening',
  baseItem: { ...recuperationPillMap.meridianOpening, stacks: 5 },
  perfectItem: { ...recuperationPillMap.meridianOpening, stacks: 10 },
  ingredients: [
    {
      item: lesserSpiritGrass,
      quantity: 5,
    },
    {
      item: shuiBlossom,
      quantity: 1,
    },
  ],
  realmProgress: 'Early',
  difficulty: 'easy',
};

export const recuperationPillRecipeIII: RecipeItem = {
  kind: 'recipe',
  name: 'Recuperation Pill (III) Recipe',
  description: 'The recipe for a Recuperation Pill suitable for a Qi Condensation cultivator.',
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'qiCondensation',
  baseItem: { ...recuperationPillMap.qiCondensation, stacks: 5 },
  perfectItem: { ...recuperationPillMap.qiCondensation, stacks: 10 },
  ingredients: [
    {
      item: greaterSpiritGrass,
      quantity: 3,
    },
    {
      item: jiankangDistillation,
      quantity: 1,
    },
  ],
  realmProgress: 'Early',
  difficulty: 'easy',
};

export const recuperationPillRecipeIV: RecipeItem = {
  kind: 'recipe',
  name: 'Recuperation Pill (IV) Recipe',
  description: 'The recipe for a Recuperation Pill suitable for a Core Formation cultivator.',
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'coreFormation',
  baseItem: { ...recuperationPillMap.coreFormation, stacks: 5 },
  perfectItem: { ...recuperationPillMap.coreFormation, stacks: 10 },
  ingredients: [
    {
      item: spiritFlameGrass,
      quantity: 3,
    },
    {
      item: celestialBlossom,
      quantity: 1,
    },
  ],
  realmProgress: 'Early',
  difficulty: 'easy',
};

export const recuperationPillRecipeV: RecipeItem = {
  kind: 'recipe',
  name: 'Recuperation Pill (V) Recipe',
  description: 'The recipe for a Recuperation Pill suitable for a Pillar Creation cultivator.',
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'pillarCreation',
  baseItem: { ...recuperationPillMap.pillarCreation, stacks: 5 },
  perfectItem: { ...recuperationPillMap.pillarCreation, stacks: 10 },
  ingredients: [
    {
      item: fleshweavingDistillation,
      quantity: 1,
    },
  ],
  realmProgress: 'Early',
  difficulty: 'easy',
};

export const recuperationPillRecipeVI: RecipeItem = {
  kind: 'recipe',
  name: 'Recuperation Pill (VI) Recipe',
  description: 'The recipe for a Recuperation Pill suitable for a Life Flourishing cultivator.',
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'lifeFlourishing',
  baseItem: { ...recuperationPillMap.lifeFlourishing, stacks: 5 },
  perfectItem: { ...recuperationPillMap.lifeFlourishing, stacks: 10 },
  ingredients: [
    {
      item: vividBoneAsh,
      quantity: 1,
    },
    {
      item: livingSpiritGrass,
      quantity: 2,
    },
  ],
  realmProgress: 'Early',
  difficulty: 'easy',
};

export const recuperationPillRecipes = [
  recuperationPillRecipeBodyForging,
  recuperationPillRecipeMeridianOpening,
  recuperationPillRecipeIII,
  recuperationPillRecipeIV,
  recuperationPillRecipeV,
  recuperationPillRecipeVI,
];
