import icon from '../../../../assets/item/recipe/pillRecipe.png';
import { RecipeItem } from '../../../../types';
import {
  dissolvingConcoctionMap,
  dissolvingConcoctionPlusMap,
  dissolvingConcoctionSMap,
} from '../../concoctions/dissolvingConcoction';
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

export const dissolvingConcoctionIIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...dissolvingConcoctionMap.meridianOpening, stacks: 5 },
  perfectItem: { ...dissolvingConcoctionPlusMap.meridianOpening, stacks: 5 },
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
  name: 'Dissolving Concoction (II) Recipe',
  description: 'The recipe for a Dissolving Concoction suitable for a Meridian Opening cultivator.',
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'meridianOpening',
  realmProgress: 'Middle',
  difficulty: 'medium',
};

export const dissolvingConcoctionIIIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...dissolvingConcoctionMap.qiCondensation, stacks: 5 },
  perfectItem: { ...dissolvingConcoctionPlusMap.qiCondensation, stacks: 5 },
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
  name: 'Dissolving Concoction (III) Recipe',
  description: 'The recipe for a Dissolving Concoction suitable for a Qi Condensation cultivator.',
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'qiCondensation',
  realmProgress: 'Middle',
  difficulty: 'medium',
};

export const dissolvingConcoctionIVRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...dissolvingConcoctionMap.coreFormation, stacks: 5 },
  perfectItem: { ...dissolvingConcoctionPlusMap.coreFormation, stacks: 5 },
  sublimeItem: { ...dissolvingConcoctionSMap.coreFormation, stacks: 5 },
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
  name: 'Dissolving Concoction (IV) Recipe',
  description: 'The recipe for a Dissolving Concoction suitable for a Core Formation cultivator.',
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'coreFormation',
  realmProgress: 'Middle',
  difficulty: 'medium',
};

export const dissolvingConcoctionVRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...dissolvingConcoctionMap.pillarCreation, stacks: 5 },
  perfectItem: { ...dissolvingConcoctionPlusMap.pillarCreation, stacks: 5 },
  sublimeItem: { ...dissolvingConcoctionSMap.pillarCreation, stacks: 5 },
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
  name: 'Dissolving Concoction (V) Recipe',
  description: 'The recipe for a Dissolving Concoction suitable for a Pillar Creation cultivator.',
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'pillarCreation',
  realmProgress: 'Middle',
  difficulty: 'medium',
};

export const dissolvingConcoctionVIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...dissolvingConcoctionMap.lifeFlourishing, stacks: 5 },
  perfectItem: { ...dissolvingConcoctionPlusMap.lifeFlourishing, stacks: 5 },
  sublimeItem: { ...dissolvingConcoctionSMap.lifeFlourishing, stacks: 5 },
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
  name: 'Dissolving Concoction (VI) Recipe',
  description: 'The recipe for a Dissolving Concoction suitable for a Life Flourishing cultivator.',
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'lifeFlourishing',
  realmProgress: 'Middle',
  difficulty: 'medium',
};

export const dissolvingConcoctionRecipes = [
  dissolvingConcoctionIIRecipe,
  dissolvingConcoctionIIIRecipe,
  dissolvingConcoctionIVRecipe,
  dissolvingConcoctionVRecipe,
  dissolvingConcoctionVIRecipe,
];
