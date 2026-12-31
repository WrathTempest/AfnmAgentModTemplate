import icon from '../../../../assets/item/recipe/pillRecipe.png';
import { RecipeItem } from '../../../../types';
import {
  enfeeblingConcoctionMap,
  enfeeblingConcoctionPlusMap,
  enfeeblingConcoctionSMap,
} from '../../concoctions/enfeeblingConcoction';
import { furyDistillation } from '../../material/distillations';
import { flaringYangBud } from '../../material/flaringYangBud';
import { goldsand } from '../../material/gold';
import { jiankangDistillation } from '../../material/jiankang';
import { nebulaFern } from '../../material/nebulaFern';
import { spiritFlameGrass } from '../../material/spiritFlameGrass';
import { greaterSpiritGrass, lesserSpiritGrass } from '../../material/spiritGrass';
import { stillnessThorn } from '../../material/stillnessThorn';
import { vividClawEssence } from '../../material/refinedMonsterParts';
import { deeppressThorn } from '../../material/deeppressThorn';

export const enfeeblingConcoctionIIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...enfeeblingConcoctionMap.meridianOpening, stacks: 5 },
  perfectItem: { ...enfeeblingConcoctionPlusMap.meridianOpening, stacks: 5 },
  ingredients: [
    {
      item: lesserSpiritGrass,
      quantity: 8,
    },
    {
      item: flaringYangBud,
      quantity: 5,
    },
  ],
  name: 'Enfeebling Concoction (II) Recipe',
  description:
    'The recipe for an Enfeebling Concoction suitable for a Meridian Opening cultivator.',
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'meridianOpening',
  realmProgress: 'Middle',
  difficulty: 'medium',
};

export const enfeeblingConcoctionIIIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...enfeeblingConcoctionMap.qiCondensation, stacks: 5 },
  perfectItem: { ...enfeeblingConcoctionPlusMap.qiCondensation, stacks: 5 },
  ingredients: [
    {
      item: greaterSpiritGrass,
      quantity: 5,
    },
    {
      item: jiankangDistillation,
      quantity: 1,
    },
    {
      item: goldsand,
      quantity: 3,
    },
  ],
  name: 'Enfeebling Concoction (III) Recipe',
  description: 'The recipe for an Enfeebling Concoction suitable for a Qi Condensation cultivator.',
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'qiCondensation',
  realmProgress: 'Middle',
  difficulty: 'medium',
};

export const enfeeblingConcoctionIVRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...enfeeblingConcoctionMap.coreFormation, stacks: 5 },
  perfectItem: { ...enfeeblingConcoctionPlusMap.coreFormation, stacks: 5 },
  sublimeItem: { ...enfeeblingConcoctionSMap.coreFormation, stacks: 5 },
  ingredients: [
    {
      item: spiritFlameGrass,
      quantity: 5,
    },
    {
      item: nebulaFern,
      quantity: 1,
    },
  ],
  name: 'Enfeebling Concoction (IV) Recipe',
  description: 'The recipe for an Enfeebling Concoction suitable for a Core Formation cultivator.',
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'coreFormation',
  realmProgress: 'Middle',
  difficulty: 'medium',
};

export const enfeeblingConcoctionVRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...enfeeblingConcoctionMap.pillarCreation, stacks: 5 },
  perfectItem: { ...enfeeblingConcoctionPlusMap.pillarCreation, stacks: 5 },
  sublimeItem: { ...enfeeblingConcoctionSMap.pillarCreation, stacks: 5 },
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
  name: 'Enfeebling Concoction (V) Recipe',
  description: 'The recipe for an Enfeebling Concoction suitable for a Pillar Creation cultivator.',
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'pillarCreation',
  realmProgress: 'Middle',
  difficulty: 'medium',
};

export const enfeeblingConcoctionVIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...enfeeblingConcoctionMap.lifeFlourishing, stacks: 5 },
  perfectItem: { ...enfeeblingConcoctionPlusMap.lifeFlourishing, stacks: 5 },
  sublimeItem: { ...enfeeblingConcoctionSMap.lifeFlourishing, stacks: 5 },
  ingredients: [
    {
      item: vividClawEssence,
      quantity: 2,
    },
    {
      item: deeppressThorn,
      quantity: 1,
    },
  ],
  name: 'Enfeebling Concoction (VI) Recipe',
  description:
    'The recipe for an Enfeebling Concoction suitable for a Life Flourishing cultivator.',
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'lifeFlourishing',
  realmProgress: 'Middle',
  difficulty: 'medium',
};

export const enfeeblingConcoctionRecipes = [
  enfeeblingConcoctionIIRecipe,
  enfeeblingConcoctionIIIRecipe,
  enfeeblingConcoctionIVRecipe,
  enfeeblingConcoctionVRecipe,
  enfeeblingConcoctionVIRecipe,
];
