import { RecipeItem } from '../../../../types/item';

import icon from '../../../../assets/item/recipe/pillRecipe.png';
import { greaterSpiritGrass, lesserSpiritGrass } from '../../material/spiritGrass';
import { lesserYuheHerb, yuheHerb } from '../../material/yuheHerb';
import {
  healingPillMap,
  healingPillPlusMap,
  healingPillSMap,
} from '../../pills/combatPills/healingPill';
import { jiankangDistillation } from '../../material/jiankang';
import { spiritFlameGrass } from '../../material/spiritFlameGrass';
import { celestialBlossom } from '../../material/celestialBlossom';
import { fleshweavingDistillation } from '../../material/distillations';
import { vividBoneAsh } from '../../material/refinedMonsterParts';

export const healingPillRecipeBodyForging: RecipeItem = {
  kind: 'recipe',
  name: 'Healing Pill (I) Recipe',
  description: 'The recipe for a Healing Pill suitable for a Body Forging cultivator.',
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'bodyForging',
  baseItem: { ...healingPillMap.bodyForging, stacks: 5 },
  perfectItem: { ...healingPillPlusMap.bodyForging, stacks: 5 },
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
  difficulty: 'easy',
};

export const healingPillRecipeII: RecipeItem = {
  kind: 'recipe',
  name: 'Healing Pill (II) Recipe',
  description: 'The recipe for a Healing Pill suitable for a Meridian Opening cultivator.',
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'meridianOpening',
  baseItem: { ...healingPillMap.meridianOpening, stacks: 5 },
  perfectItem: { ...healingPillPlusMap.meridianOpening, stacks: 5 },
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
  difficulty: 'easy',
};

export const healingPillRecipeIII: RecipeItem = {
  kind: 'recipe',
  name: 'Healing Pill (III) Recipe',
  description: 'The recipe for a Healing Pill suitable for a Qi Condensation cultivator.',
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'qiCondensation',
  baseItem: { ...healingPillMap.qiCondensation, stacks: 5 },
  perfectItem: { ...healingPillPlusMap.qiCondensation, stacks: 5 },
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
  realmProgress: 'Early',
  difficulty: 'easy',
};

export const healingPillRecipeIV: RecipeItem = {
  kind: 'recipe',
  name: 'Healing Pill (IV) Recipe',
  description: 'The recipe for a Healing Pill suitable for a Core Formation cultivator.',
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'coreFormation',
  baseItem: { ...healingPillMap.coreFormation, stacks: 5 },
  perfectItem: { ...healingPillPlusMap.coreFormation, stacks: 5 },
  sublimeItem: { ...healingPillSMap.coreFormation, stacks: 5 },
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
  realmProgress: 'Early',
  difficulty: 'easy',
};

export const healingPillRecipeV: RecipeItem = {
  kind: 'recipe',
  name: 'Healing Pill (V) Recipe',
  description: 'The recipe for a Healing Pill suitable for a Pillar Creation cultivator.',
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'pillarCreation',
  baseItem: { ...healingPillMap.pillarCreation, stacks: 5 },
  perfectItem: { ...healingPillPlusMap.pillarCreation, stacks: 5 },
  sublimeItem: { ...healingPillSMap.pillarCreation, stacks: 5 },
  ingredients: [
    {
      item: fleshweavingDistillation,
      quantity: 2,
    },
  ],
  realmProgress: 'Early',
  difficulty: 'easy',
};

export const healingPillRecipeVI: RecipeItem = {
  kind: 'recipe',
  name: 'Healing Pill (VI) Recipe',
  description: 'The recipe for a Healing Pill suitable for a Life Flourishing cultivator.',
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'lifeFlourishing',
  baseItem: { ...healingPillMap.lifeFlourishing, stacks: 5 },
  perfectItem: { ...healingPillPlusMap.lifeFlourishing, stacks: 5 },
  sublimeItem: { ...healingPillSMap.lifeFlourishing, stacks: 5 },
  ingredients: [
    {
      item: vividBoneAsh,
      quantity: 2,
    },
  ],
  realmProgress: 'Early',
  difficulty: 'easy',
};

export const healingPillRecipes = [
  healingPillRecipeBodyForging,
  healingPillRecipeII,
  healingPillRecipeIII,
  healingPillRecipeIV,
  healingPillRecipeV,
  healingPillRecipeVI,
];
