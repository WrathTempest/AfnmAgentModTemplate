import { RecipeItem } from '../../../../types/item';

import icon from '../../../../assets/item/recipe/pillRecipe.png';
import { greaterSpiritGrass, lesserSpiritGrass } from '../../material/spiritGrass';
import {
  copperedgePillMap,
  copperedgePillPlusMap,
  copperedgePillSMap,
} from '../../pills/combatPills/copperedgePill';
import { coldIron, ironOre } from '../../material/iron';
import { deepCopper, shimmeringCopperite } from '../../material/copper';
import { spiritFlameGrass } from '../../material/spiritFlameGrass';
import { crimsonDewFlower } from '../../material/crimsonDewFlower';
import { aegisDistillation, furyDistillation } from '../../material/distillations';
import { vividClawAsh, vividScaleAsh } from '../../material/refinedMonsterParts';

export const copperedgePillIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...copperedgePillMap.bodyForging, stacks: 5 },
  perfectItem: { ...copperedgePillPlusMap.bodyForging, stacks: 5 },
  ingredients: [
    {
      item: lesserSpiritGrass,
      quantity: 5,
    },
    {
      item: ironOre,
      quantity: 3,
    },
  ],
  name: 'Copperedge Pill (I) Recipe',
  description: 'The recipe for a Copperedge Pill suitable for a Body Forging cultivator.',
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'bodyForging',
  realmProgress: 'Middle',
  difficulty: 'easy',
};

export const copperedgePillIIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...copperedgePillMap.meridianOpening, stacks: 5 },
  perfectItem: { ...copperedgePillPlusMap.meridianOpening, stacks: 5 },
  ingredients: [
    {
      item: lesserSpiritGrass,
      quantity: 7,
    },
    {
      item: ironOre,
      quantity: 5,
    },
    {
      item: coldIron,
      quantity: 1,
    },
  ],
  name: 'Copperedge Pill (II) Recipe',
  description: 'The recipe for a Copperedge Pill suitable for a Meridian Opening cultivator.',
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'meridianOpening',
  realmProgress: 'Middle',
  difficulty: 'easy',
};

export const copperedgePillIIIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...copperedgePillMap.qiCondensation, stacks: 5 },
  perfectItem: { ...copperedgePillPlusMap.qiCondensation, stacks: 5 },
  ingredients: [
    {
      item: greaterSpiritGrass,
      quantity: 5,
    },
    {
      item: deepCopper,
      quantity: 3,
    },
    {
      item: shimmeringCopperite,
      quantity: 1,
    },
  ],
  name: 'Copperedge Pill (III) Recipe',
  description: 'The recipe for an Copperedge Pill suitable for a Qi Condensation cultivator.',
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'qiCondensation',
  realmProgress: 'Middle',
  difficulty: 'easy',
};

export const copperedgePillIVRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...copperedgePillMap.coreFormation, stacks: 5 },
  perfectItem: { ...copperedgePillPlusMap.coreFormation, stacks: 5 },
  sublimeItem: { ...copperedgePillSMap.coreFormation, stacks: 5 },
  ingredients: [
    {
      item: spiritFlameGrass,
      quantity: 5,
    },
    {
      item: deepCopper,
      quantity: 5,
    },
    {
      item: crimsonDewFlower,
      quantity: 2,
    },
  ],
  name: 'Copperedge Pill (IV) Recipe',
  description: 'The recipe for an Copperedge Pill suitable for a Core Formation cultivator.',
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'coreFormation',
  realmProgress: 'Middle',
  difficulty: 'easy',
};

export const copperedgePillVRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...copperedgePillMap.pillarCreation, stacks: 5 },
  perfectItem: { ...copperedgePillPlusMap.pillarCreation, stacks: 5 },
  sublimeItem: { ...copperedgePillSMap.pillarCreation, stacks: 5 },
  ingredients: [
    {
      item: furyDistillation,
      quantity: 2,
    },
    {
      item: aegisDistillation,
      quantity: 1,
    },
  ],
  name: 'Copperedge Pill (V) Recipe',
  description: 'The recipe for an Copperedge Pill suitable for a Pillar Creation cultivator.',
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'pillarCreation',
  realmProgress: 'Middle',
  difficulty: 'easy',
};

export const copperedgePillVIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...copperedgePillMap.lifeFlourishing, stacks: 5 },
  perfectItem: { ...copperedgePillPlusMap.lifeFlourishing, stacks: 5 },
  sublimeItem: { ...copperedgePillSMap.lifeFlourishing, stacks: 5 },
  ingredients: [
    {
      item: vividClawAsh,
      quantity: 2,
    },
    {
      item: vividScaleAsh,
      quantity: 1,
    },
  ],
  name: 'Copperedge Pill (VI) Recipe',
  description: 'The recipe for an Copperedge Pill suitable for a Life Flourishing cultivator.',
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'lifeFlourishing',
  realmProgress: 'Middle',
  difficulty: 'easy',
};

export const copperedgePillRecipes = [
  copperedgePillIRecipe,
  copperedgePillIIRecipe,
  copperedgePillIIIRecipe,
  copperedgePillIVRecipe,
  copperedgePillVRecipe,
  copperedgePillVIRecipe,
];
