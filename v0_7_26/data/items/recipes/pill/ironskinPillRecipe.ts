import { RecipeItem } from '../../../../types/item';

import icon from '../../../../assets/item/recipe/pillRecipe.png';
import { greaterSpiritGrass, lesserSpiritGrass } from '../../material/spiritGrass';
import { bloodIron, ironOre } from '../../material/iron';
import {
  ironskinPillMap,
  ironskinPillPlusMap,
  ironskinPillSMap,
} from '../../pills/combatPills/ironskinPill';
import { spiritFlameGrass } from '../../material/spiritFlameGrass';
import { voidLotus } from '../../material/voidLotus';
import { aegisDistillation } from '../../material/distillations';
import { stillnessThorn } from '../../material/stillnessThorn';
import { vividScaleAsh } from '../../material/refinedMonsterParts';
import { livingSpiritGrass } from '../../material/spiritGrass';

export const ironskinPillIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...ironskinPillMap.bodyForging, stacks: 5 },
  perfectItem: { ...ironskinPillPlusMap.bodyForging, stacks: 5 },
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
  name: 'Ironskin Pill (I) Recipe',
  description: 'The recipe for an Ironskin Pill suitable for a Body Forging cultivator.',
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'bodyForging',
  realmProgress: 'Middle',
  difficulty: 'easy',
};

export const ironskinPillIIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...ironskinPillMap.meridianOpening, stacks: 5 },
  perfectItem: { ...ironskinPillPlusMap.meridianOpening, stacks: 5 },
  ingredients: [
    {
      item: lesserSpiritGrass,
      quantity: 7,
    },
    {
      item: ironOre,
      quantity: 7,
    },
  ],
  name: 'Ironskin Pill (II) Recipe',
  description: 'The recipe for an Ironskin Pill suitable for a Meridian Opening cultivator.',
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'meridianOpening',
  realmProgress: 'Middle',
  difficulty: 'easy',
};

export const ironskinPillIIIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...ironskinPillMap.qiCondensation, stacks: 5 },
  perfectItem: { ...ironskinPillPlusMap.qiCondensation, stacks: 5 },
  ingredients: [
    {
      item: greaterSpiritGrass,
      quantity: 5,
    },
    {
      item: bloodIron,
      quantity: 3,
    },
  ],
  name: 'Ironskin Pill (III) Recipe',
  description: 'The recipe for an Ironskin Pill suitable for a Qi Condensation cultivator.',
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'qiCondensation',
  realmProgress: 'Middle',
  difficulty: 'easy',
};

export const ironskinPillIVRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...ironskinPillMap.coreFormation, stacks: 5 },
  perfectItem: { ...ironskinPillPlusMap.coreFormation, stacks: 5 },
  sublimeItem: { ...ironskinPillSMap.coreFormation, stacks: 5 },
  ingredients: [
    {
      item: spiritFlameGrass,
      quantity: 5,
    },
    {
      item: voidLotus,
      quantity: 1,
    },
  ],
  name: 'Ironskin Pill (IV) Recipe',
  description: 'The recipe for an Ironskin Pill suitable for a Core Formation cultivator.',
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'coreFormation',
  realmProgress: 'Middle',
  difficulty: 'easy',
};

export const ironskinPillVRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...ironskinPillMap.pillarCreation, stacks: 5 },
  perfectItem: { ...ironskinPillPlusMap.pillarCreation, stacks: 5 },
  sublimeItem: { ...ironskinPillSMap.pillarCreation, stacks: 5 },
  ingredients: [
    {
      item: aegisDistillation,
      quantity: 2,
    },
    {
      item: stillnessThorn,
      quantity: 1,
    },
  ],
  name: 'Ironskin Pill (V) Recipe',
  description: 'The recipe for an Ironskin Pill suitable for a Pillar Creation cultivator.',
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'pillarCreation',
  realmProgress: 'Middle',
  difficulty: 'easy',
};

export const ironskinPillVIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...ironskinPillMap.lifeFlourishing, stacks: 5 },
  perfectItem: { ...ironskinPillPlusMap.lifeFlourishing, stacks: 5 },
  sublimeItem: { ...ironskinPillSMap.lifeFlourishing, stacks: 5 },
  ingredients: [
    {
      item: livingSpiritGrass,
      quantity: 2,
    },
    {
      item: vividScaleAsh,
      quantity: 2,
    },
  ],
  name: 'Ironskin Pill (VI) Recipe',
  description: 'The recipe for an Ironskin Pill suitable for a Life Flourishing cultivator.',
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'lifeFlourishing',
  realmProgress: 'Middle',
  difficulty: 'medium',
};

export const ironskinPillRecipes = [
  ironskinPillIRecipe,
  ironskinPillIIRecipe,
  ironskinPillIIIRecipe,
  ironskinPillIVRecipe,
  ironskinPillVRecipe,
  ironskinPillVIRecipe,
];
