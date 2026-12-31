import {
  toxicConcoctionMap,
  toxicConcoctionPlusMap,
  toxicConcoctionSMap,
} from '../../concoctions/toxicConcoction';
import icon from '../../../../assets/item/recipe/pillRecipe.png';
import { greaterSpiritGrass, lesserSpiritGrass } from '../../material/spiritGrass';
import { flaringYangBud } from '../../material/flaringYangBud';
import { bloodIron, coldIron } from '../../material/iron';
import { RecipeItem } from '../../../../types';
import { jiankangDistillation } from '../../material/jiankang';
import { goldsand } from '../../material/gold';
import { spiritFlameGrass } from '../../material/spiritFlameGrass';
import { soulvine } from '../../material/soulvine';
import { moonmeldDistillation } from '../../material/moonmeldDistillation';
import { voidLotus } from '../../material/voidLotus';
import { furyDistillation } from '../../material/distillations';
import { stillnessThorn } from '../../material/stillnessThorn';
import { vividClawEssence } from '../../material/refinedMonsterParts';
import { deeppressThorn } from '../../material/deeppressThorn';

export const toxicConcoctionIIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...toxicConcoctionMap.meridianOpening, stacks: 5 },
  perfectItem: { ...toxicConcoctionPlusMap.meridianOpening, stacks: 5 },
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
      quantity: 1,
    },
  ],
  name: 'Toxic Concoction (II) Recipe',
  description: 'The recipe for a Toxic Concoction suitable for a Meridian Opening cultivator.',
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'meridianOpening',
  realmProgress: 'Middle',
  difficulty: 'medium',
};

export const toxicConcoctionIIIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...toxicConcoctionMap.qiCondensation, stacks: 5 },
  perfectItem: { ...toxicConcoctionPlusMap.qiCondensation, stacks: 5 },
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
      item: bloodIron,
      quantity: 1,
    },
  ],
  name: 'Toxic Concoction (III) Recipe',
  description: 'The recipe for a Toxic Concoction suitable for a Qi Condensation cultivator.',
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'qiCondensation',
  realmProgress: 'Middle',
  difficulty: 'medium',
};

export const toxicConcoctionIVRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...toxicConcoctionMap.coreFormation, stacks: 5 },
  perfectItem: { ...toxicConcoctionPlusMap.coreFormation, stacks: 5 },
  sublimeItem: { ...toxicConcoctionSMap.coreFormation, stacks: 5 },
  ingredients: [
    {
      item: spiritFlameGrass,
      quantity: 5,
    },
    {
      item: soulvine,
      quantity: 3,
    },
    {
      item: moonmeldDistillation,
      quantity: 3,
    },
    {
      item: voidLotus,
      quantity: 2,
    },
  ],
  name: 'Toxic Concoction (IV) Recipe',
  description: 'The recipe for a Toxic Concoction suitable for a Core Formation cultivator.',
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'coreFormation',
  realmProgress: 'Middle',
  difficulty: 'medium',
};

export const toxicConcoctionVRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...toxicConcoctionMap.pillarCreation, stacks: 5 },
  perfectItem: { ...toxicConcoctionPlusMap.pillarCreation, stacks: 5 },
  sublimeItem: { ...toxicConcoctionSMap.pillarCreation, stacks: 5 },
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
  name: 'Toxic Concoction (V) Recipe',
  description: 'The recipe for a Toxic Concoction suitable for a Pillar Creation cultivator.',
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'pillarCreation',
  realmProgress: 'Middle',
  difficulty: 'medium',
};

export const toxicConcoctionVIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...toxicConcoctionMap.lifeFlourishing, stacks: 5 },
  perfectItem: { ...toxicConcoctionPlusMap.lifeFlourishing, stacks: 5 },
  sublimeItem: { ...toxicConcoctionSMap.lifeFlourishing, stacks: 5 },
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
  name: 'Toxic Concoction (VI) Recipe',
  description: 'The recipe for a Toxic Concoction suitable for a Life Flourishing cultivator.',
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'lifeFlourishing',
  realmProgress: 'Middle',
  difficulty: 'medium',
};

export const toxicConcoctionRecipes = [
  toxicConcoctionIIRecipe,
  toxicConcoctionIIIRecipe,
  toxicConcoctionIVRecipe,
  toxicConcoctionVRecipe,
  toxicConcoctionVIRecipe,
];
