import icon from '../../../../assets/item/recipe/pillRecipe.png';
import { RecipeItem } from '../../../../types';
import {
  spiritRendConcoctionMap,
  spiritRendConcoctionPlusMap,
  spiritRendConcoctionSMap,
} from '../../concoctions/spiritRendConcoction';
import { etherealHerb } from '../../material/etherealHerb';
import { dragoneyeGold, goldsand } from '../../material/gold';
import { netherJade } from '../../material/jade';
import { jiankangDistillation } from '../../material/jiankang';
import { moonmeldDistillation } from '../../material/moonmeldDistillation';
import { resonatingSilver } from '../../material/resonatingSilver';
import { soulvine } from '../../material/soulvine';
import { spiritFlameGrass } from '../../material/spiritFlameGrass';
import { greaterSpiritGrass, lesserSpiritGrass } from '../../material/spiritGrass';
import { aegisDistillation } from '../../material/distillations';
import { stillnessThorn } from '../../material/stillnessThorn';
import { vividScaleEssence } from '../../material/refinedMonsterParts';
import { deeppressThorn } from '../../material/deeppressThorn';

export const spiritRendConcoctionIIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...spiritRendConcoctionMap.meridianOpening, stacks: 5 },
  perfectItem: { ...spiritRendConcoctionPlusMap.meridianOpening, stacks: 5 },
  ingredients: [
    {
      item: lesserSpiritGrass,
      quantity: 5,
    },
    {
      item: resonatingSilver,
      quantity: 2,
    },
    {
      item: netherJade,
      quantity: 1,
    },
  ],
  name: 'Spirit Rend Concoction (II) Recipe',
  description:
    'The recipe for a Spirit Rend Concoction suitable for a Meridian Opening cultivator.',
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'meridianOpening',
  realmProgress: 'Middle',
  difficulty: 'medium',
};

export const spiritRendConcoctionIIIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...spiritRendConcoctionMap.qiCondensation, stacks: 5 },
  perfectItem: { ...spiritRendConcoctionPlusMap.qiCondensation, stacks: 5 },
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
      item: dragoneyeGold,
      quantity: 1,
    },
  ],
  name: 'Spirit Rend Concoction (III) Recipe',
  description: 'The recipe for a Spirit Rend Concoction suitable for a Qi Condensation cultivator.',
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'qiCondensation',
  realmProgress: 'Middle',
  difficulty: 'medium',
};

export const spiritRendConcoctionIVRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...spiritRendConcoctionMap.coreFormation, stacks: 5 },
  perfectItem: { ...spiritRendConcoctionPlusMap.coreFormation, stacks: 5 },
  sublimeItem: { ...spiritRendConcoctionSMap.coreFormation, stacks: 5 },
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
      item: etherealHerb,
      quantity: 2,
    },
  ],
  name: 'Spirit Rend Concoction (IV) Recipe',
  description: 'The recipe for a Spirit Rend Concoction suitable for a Core Formation cultivator.',
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'coreFormation',
  realmProgress: 'Middle',
  difficulty: 'medium',
};

export const spiritRendConcoctionVRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...spiritRendConcoctionMap.pillarCreation, stacks: 5 },
  perfectItem: { ...spiritRendConcoctionPlusMap.pillarCreation, stacks: 5 },
  sublimeItem: { ...spiritRendConcoctionSMap.pillarCreation, stacks: 5 },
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
  name: 'Spirit Rend Concoction (V) Recipe',
  description: 'The recipe for a Spirit Rend Concoction suitable for a Pillar Creation cultivator.',
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'pillarCreation',
  realmProgress: 'Middle',
  difficulty: 'medium',
};

export const spiritRendConcoctionVIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...spiritRendConcoctionMap.lifeFlourishing, stacks: 5 },
  perfectItem: { ...spiritRendConcoctionPlusMap.lifeFlourishing, stacks: 5 },
  sublimeItem: { ...spiritRendConcoctionSMap.lifeFlourishing, stacks: 5 },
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
  name: 'Spirit Rend Concoction (VI) Recipe',
  description:
    'The recipe for a Spirit Rend Concoction suitable for a Life Flourishing cultivator.',
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'lifeFlourishing',
  realmProgress: 'Middle',
  difficulty: 'medium',
};

export const spiritRendConcoctionRecipes = [
  spiritRendConcoctionIIRecipe,
  spiritRendConcoctionIIIRecipe,
  spiritRendConcoctionIVRecipe,
  spiritRendConcoctionVRecipe,
  spiritRendConcoctionVIRecipe,
];
