import { RecipeItem } from '../../../../types/item';

import icon from '../../../../assets/item/recipe/pillRecipe.png';
import { greaterSpiritGrass, lesserSpiritGrass } from '../../material/spiritGrass';
import {
  pulseHealPillMap,
  pulseHealPillPlusMap,
  pulseHealPillSMap,
} from '../../pills/combatPills/pulseHealPill';
import { jiankangDistillation } from '../../material/jiankang';
import { goldsand } from '../../material/gold';
import { spiritFlameGrass } from '../../material/spiritFlameGrass';
import { celestialBlossom } from '../../material/celestialBlossom';
import { moonmeldDistillation } from '../../material/moonmeldDistillation';
import { stillnessThorn } from '../../material/stillnessThorn';
import { fleshweavingDistillation } from '../../material/distillations';
import { lesserYuheHerb, yuheHerb } from '../../material/yuheHerb';
import { vividBoneAsh } from '../../material/refinedMonsterParts';
import { deeppressThorn } from '../../material/deeppressThorn';

export const pulseHealPillRecipeI: RecipeItem = {
  kind: 'recipe',
  name: `${pulseHealPillMap.bodyForging.name} Recipe`,
  description: 'The recipe for a Pulsed Healing Pill suitable for a Body Forging cultivator.',
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'bodyForging',
  baseItem: { ...pulseHealPillMap.bodyForging, stacks: 5 },
  perfectItem: { ...pulseHealPillPlusMap.bodyForging, stacks: 5 },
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

export const pulseHealPillRecipeII: RecipeItem = {
  kind: 'recipe',
  name: `${pulseHealPillMap.meridianOpening.name} Recipe`,
  description: 'The recipe for a Pulsed Healing Pill suitable for a Meridian Opening cultivator.',
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'meridianOpening',
  baseItem: { ...pulseHealPillMap.meridianOpening, stacks: 5 },
  perfectItem: { ...pulseHealPillPlusMap.meridianOpening, stacks: 5 },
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

export const pulseHealPillRecipeIII: RecipeItem = {
  kind: 'recipe',
  name: `${pulseHealPillMap.qiCondensation.name} Recipe`,
  description: 'The recipe for a Pulsed Healing Pill suitable for a Qi Condensation cultivator.',
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'qiCondensation',
  baseItem: { ...pulseHealPillMap.qiCondensation, stacks: 5 },
  perfectItem: { ...pulseHealPillPlusMap.qiCondensation, stacks: 5 },
  ingredients: [
    {
      item: greaterSpiritGrass,
      quantity: 5,
    },
    {
      item: goldsand,
      quantity: 1,
    },
    {
      item: jiankangDistillation,
      quantity: 1,
    },
  ],
  realmProgress: 'Early',
  difficulty: 'hard',
};

export const pulseHealPillRecipeIV: RecipeItem = {
  kind: 'recipe',
  name: `${pulseHealPillMap.coreFormation.name} Recipe`,
  description: 'The recipe for a Pulsed Healing Pill suitable for a Core Formation cultivator.',
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'coreFormation',
  baseItem: { ...pulseHealPillMap.coreFormation, stacks: 5 },
  perfectItem: { ...pulseHealPillPlusMap.coreFormation, stacks: 5 },
  sublimeItem: { ...pulseHealPillSMap.coreFormation, stacks: 5 },
  ingredients: [
    {
      item: spiritFlameGrass,
      quantity: 5,
    },
    {
      item: celestialBlossom,
      quantity: 1,
    },
    {
      item: moonmeldDistillation,
      quantity: 1,
    },
  ],
  realmProgress: 'Middle',
  difficulty: 'hard',
};

export const pulseHealPillRecipeV: RecipeItem = {
  kind: 'recipe',
  name: `${pulseHealPillMap.pillarCreation.name} Recipe`,
  description: 'The recipe for a Pulsed Healing Pill suitable for a Pillar Creation cultivator.',
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'pillarCreation',
  baseItem: { ...pulseHealPillMap.pillarCreation, stacks: 5 },
  perfectItem: { ...pulseHealPillPlusMap.pillarCreation, stacks: 5 },
  sublimeItem: { ...pulseHealPillSMap.pillarCreation, stacks: 5 },
  ingredients: [
    {
      item: fleshweavingDistillation,
      quantity: 3,
    },
    {
      item: stillnessThorn,
      quantity: 1,
    },
  ],
  realmProgress: 'Middle',
  difficulty: 'hard',
};

export const pulseHealPillRecipeVI: RecipeItem = {
  kind: 'recipe',
  name: `${pulseHealPillMap.lifeFlourishing.name} Recipe`,
  description: 'The recipe for a Pulsed Healing Pill suitable for a Life Flourishing cultivator.',
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'lifeFlourishing',
  baseItem: { ...pulseHealPillMap.lifeFlourishing, stacks: 5 },
  perfectItem: { ...pulseHealPillPlusMap.lifeFlourishing, stacks: 5 },
  sublimeItem: { ...pulseHealPillSMap.lifeFlourishing, stacks: 5 },
  ingredients: [
    {
      item: vividBoneAsh,
      quantity: 3,
    },
    {
      item: deeppressThorn,
      quantity: 1,
    },
  ],
  realmProgress: 'Middle',
  difficulty: 'hard',
};

export const pulseHealPillRecipes = [
  pulseHealPillRecipeI,
  pulseHealPillRecipeII,
  pulseHealPillRecipeIII,
  pulseHealPillRecipeIV,
  pulseHealPillRecipeV,
  pulseHealPillRecipeVI,
];
