import icon from '../../../../assets/item/recipe/pillRecipe.png';
import { RecipeItem } from '../../../../types';
import {
  sickeningConcoctionMap,
  sickeningConcoctionPlusMap,
  sickeningConcoctionSMap,
} from '../../concoctions/sickeningConcoction';
import { aegisDistillation } from '../../material/distillations';
import { dreamtideGrass } from '../../material/dreamtideGrass';
import { flaringYangBud } from '../../material/flaringYangBud';
import { goldsand } from '../../material/gold';
import { coldIron } from '../../material/iron';
import { jiankangDistillation } from '../../material/jiankang';
import { moonmeldDistillation } from '../../material/moonmeldDistillation';
import { qiteraFiber } from '../../material/qiteraFiber';
import { soulvine } from '../../material/soulvine';
import { spiritFlameGrass } from '../../material/spiritFlameGrass';
import { greaterSpiritGrass, lesserSpiritGrass } from '../../material/spiritGrass';
import { stillnessThorn } from '../../material/stillnessThorn';
import { vividScaleEssence } from '../../material/refinedMonsterParts';
import { deeppressThorn } from '../../material/deeppressThorn';

export const sickeningConcoctionIIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...sickeningConcoctionMap.meridianOpening, stacks: 5 },
  perfectItem: { ...sickeningConcoctionPlusMap.meridianOpening, stacks: 5 },
  ingredients: [
    {
      item: lesserSpiritGrass,
      quantity: 5,
    },
    {
      item: flaringYangBud,
      quantity: 3,
    },
    {
      item: coldIron,
      quantity: 2,
    },
  ],
  name: 'Sickening Concoction (II) Recipe',
  description: 'The recipe for a Sickening Concoction suitable for a Meridian Opening cultivator.',
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'meridianOpening',
  realmProgress: 'Middle',
  difficulty: 'medium',
};

export const sickeningConcoctionIIIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...sickeningConcoctionMap.qiCondensation, stacks: 5 },
  perfectItem: { ...sickeningConcoctionPlusMap.qiCondensation, stacks: 5 },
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
      item: qiteraFiber,
      quantity: 2,
    },
  ],
  name: 'Sickening Concoction (III) Recipe',
  description: 'The recipe for a Sickening Concoction suitable for a Qi Condensation cultivator.',
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'qiCondensation',
  realmProgress: 'Middle',
  difficulty: 'medium',
};

export const sickeningConcoctionIVRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...sickeningConcoctionMap.coreFormation, stacks: 5 },
  perfectItem: { ...sickeningConcoctionPlusMap.coreFormation, stacks: 5 },
  sublimeItem: { ...sickeningConcoctionSMap.coreFormation, stacks: 5 },
  ingredients: [
    {
      item: spiritFlameGrass,
      quantity: 5,
    },
    {
      item: moonmeldDistillation,
      quantity: 3,
    },
    {
      item: soulvine,
      quantity: 3,
    },
    {
      item: dreamtideGrass,
      quantity: 2,
    },
  ],
  name: 'Sickening Concoction (IV) Recipe',
  description: 'The recipe for a Sickening Concoction suitable for a Core Formation cultivator.',
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'coreFormation',
  realmProgress: 'Middle',
  difficulty: 'medium',
};

export const sickeningConcoctionVRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...sickeningConcoctionMap.pillarCreation, stacks: 5 },
  perfectItem: { ...sickeningConcoctionPlusMap.pillarCreation, stacks: 5 },
  sublimeItem: { ...sickeningConcoctionSMap.pillarCreation, stacks: 5 },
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
  name: 'Sickening Concoction (V) Recipe',
  description: 'The recipe for a Sickening Concoction suitable for a Pillar Creation cultivator.',
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'pillarCreation',
  realmProgress: 'Middle',
  difficulty: 'medium',
};

export const sickeningConcoctionVIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...sickeningConcoctionMap.lifeFlourishing, stacks: 5 },
  perfectItem: { ...sickeningConcoctionPlusMap.lifeFlourishing, stacks: 5 },
  sublimeItem: { ...sickeningConcoctionSMap.lifeFlourishing, stacks: 5 },
  ingredients: [
    {
      item: vividScaleEssence,
      quantity: 2,
    },
    {
      item: deeppressThorn,
      quantity: 1,
    },
  ],
  name: 'Sickening Concoction (VI) Recipe',
  description: 'The recipe for a Sickening Concoction suitable for a Life Flourishing cultivator.',
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'lifeFlourishing',
  realmProgress: 'Middle',
  difficulty: 'medium',
};

export const sickeningConcoctionRecipes = [
  sickeningConcoctionIIRecipe,
  sickeningConcoctionIIIRecipe,
  sickeningConcoctionIVRecipe,
  sickeningConcoctionVRecipe,
  sickeningConcoctionVIRecipe,
];
