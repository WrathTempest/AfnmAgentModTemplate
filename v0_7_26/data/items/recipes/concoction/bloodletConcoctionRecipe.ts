import icon from '../../../../assets/item/recipe/pillRecipe.png';
import { RecipeItem } from '../../../../types';
import {
  bloodletConcoctionMap,
  bloodletConcoctionPlusMap,
  bloodletConcoctionSMap,
} from '../../concoctions/bloodletConcoction';
import { burningBlood } from '../../material/burningBlood';
import { congealedBloodDrop } from '../../material/congealedBloodDrop';
import { crimsonDewFlower } from '../../material/crimsonDewFlower';
import { flaringYangBud } from '../../material/flaringYangBud';
import { goldsand } from '../../material/gold';
import { jiankangDistillation } from '../../material/jiankang';
import { moonmeldDistillation } from '../../material/moonmeldDistillation';
import { shadowMote } from '../../material/shadowMote';
import { spiritFlameGrass } from '../../material/spiritFlameGrass';
import { greaterSpiritGrass, lesserSpiritGrass } from '../../material/spiritGrass';
import { fleshweavingDistillation } from '../../material/distillations';
import { stillnessThorn } from '../../material/stillnessThorn';
import { vividBoneEssence } from '../../material/refinedMonsterParts';
import { deeppressThorn } from '../../material/deeppressThorn';

export const bloodletConcoctionIIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...bloodletConcoctionMap.meridianOpening, stacks: 5 },
  perfectItem: { ...bloodletConcoctionPlusMap.meridianOpening, stacks: 5 },
  ingredients: [
    {
      item: lesserSpiritGrass,
      quantity: 5,
    },
    {
      item: burningBlood,
      quantity: 2,
    },
    {
      item: flaringYangBud,
      quantity: 2,
    },
  ],
  name: 'Bloodlet Concoction (II) Recipe',
  description: 'The recipe for a Bloodlet Concoction suitable for a Meridian Opening cultivator.',
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'meridianOpening',
  realmProgress: 'Middle',
  difficulty: 'medium',
};

export const bloodletConcoctionIIIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...bloodletConcoctionMap.qiCondensation, stacks: 5 },
  perfectItem: { ...bloodletConcoctionPlusMap.qiCondensation, stacks: 5 },
  ingredients: [
    {
      item: greaterSpiritGrass,
      quantity: 5,
    },
    {
      item: jiankangDistillation,
      quantity: 3,
    },
    {
      item: goldsand,
      quantity: 2,
    },
    {
      item: congealedBloodDrop,
      quantity: 1,
    },
  ],
  name: 'Bloodlet Concoction (III) Recipe',
  description: 'The recipe for a Bloodlet Concoction suitable for a Qi Condensation cultivator.',
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'qiCondensation',
  realmProgress: 'Middle',
  difficulty: 'medium',
};

export const bloodletConcoctionIVRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...bloodletConcoctionMap.coreFormation, stacks: 5 },
  perfectItem: { ...bloodletConcoctionPlusMap.coreFormation, stacks: 5 },
  sublimeItem: { ...bloodletConcoctionSMap.coreFormation, stacks: 5 },
  ingredients: [
    {
      item: spiritFlameGrass,
      quantity: 5,
    },
    {
      item: crimsonDewFlower,
      quantity: 3,
    },
    {
      item: moonmeldDistillation,
      quantity: 3,
    },
    {
      item: shadowMote,
      quantity: 1,
    },
  ],
  name: 'Bloodlet Concoction (IV) Recipe',
  description: 'The recipe for a Bloodlet Concoction suitable for a Core Formation cultivator.',
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'coreFormation',
  realmProgress: 'Middle',
  difficulty: 'medium',
};

export const bloodletConcoctionVRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...bloodletConcoctionMap.pillarCreation, stacks: 5 },
  perfectItem: { ...bloodletConcoctionPlusMap.pillarCreation, stacks: 5 },
  sublimeItem: { ...bloodletConcoctionSMap.pillarCreation, stacks: 5 },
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
  name: 'Bloodlet Concoction (V) Recipe',
  description: 'The recipe for a Bloodlet Concoction suitable for a Pillar Creation cultivator.',
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'pillarCreation',
  realmProgress: 'Middle',
  difficulty: 'medium',
};

export const bloodletConcoctionVIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...bloodletConcoctionMap.lifeFlourishing, stacks: 5 },
  perfectItem: { ...bloodletConcoctionPlusMap.lifeFlourishing, stacks: 5 },
  sublimeItem: { ...bloodletConcoctionSMap.lifeFlourishing, stacks: 5 },
  ingredients: [
    {
      item: vividBoneEssence,
      quantity: 2,
    },
    {
      item: deeppressThorn,
      quantity: 1,
    },
  ],
  name: 'Bloodlet Concoction (VI) Recipe',
  description: 'The recipe for a Bloodlet Concoction suitable for a Life Flourishing cultivator.',
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'lifeFlourishing',
  realmProgress: 'Middle',
  difficulty: 'medium',
};

export const bloodletConcoctionRecipes = [
  bloodletConcoctionIIRecipe,
  bloodletConcoctionIIIRecipe,
  bloodletConcoctionIVRecipe,
  bloodletConcoctionVRecipe,
  bloodletConcoctionVIRecipe,
];
