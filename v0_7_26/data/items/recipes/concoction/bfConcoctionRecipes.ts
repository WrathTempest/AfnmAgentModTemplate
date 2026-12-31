import icon from '../../../../assets/item/recipe/pillRecipe.png';
import { RecipeItem } from '../../../../types';
import {
  bloodletConcoctionMap,
  bloodletConcoctionPlusMap,
} from '../../concoctions/bloodletConcoction';
import {
  dissolvingConcoctionMap,
  dissolvingConcoctionPlusMap,
} from '../../concoctions/dissolvingConcoction';
import {
  enfeeblingConcoctionMap,
  enfeeblingConcoctionPlusMap,
} from '../../concoctions/enfeeblingConcoction';
import {
  spiritRendConcoctionMap,
  spiritRendConcoctionPlusMap,
} from '../../concoctions/spiritRendConcoction';
import { toxicConcoctionMap, toxicConcoctionPlusMap } from '../../concoctions/toxicConcoction';
import { flaringYangBud } from '../../material/flaringYangBud';
import { netherJade } from '../../material/jade';
import { coldIron } from '../../material/iron';
import { lesserSpiritGrass } from '../../material/spiritGrass';
import {
  sickeningConcoctionMap,
  sickeningConcoctionPlusMap,
} from '../../concoctions/sickeningConcoction';

export const bloodletConcoctionIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...bloodletConcoctionMap.bodyForging, stacks: 5 },
  perfectItem: { ...bloodletConcoctionPlusMap.bodyForging, stacks: 5 },
  ingredients: [
    {
      item: lesserSpiritGrass,
      quantity: 5,
    },
    {
      item: flaringYangBud,
      quantity: 2,
    },
  ],
  name: 'Bloodlet Concoction (I) Recipe',
  description: 'The recipe for a Bloodlet Concoction suitable for a Body Forging cultivator.',
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'bodyForging',
  realmProgress: 'Early',
  difficulty: 'easy',
};

export const dissolvingConcoctionIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...dissolvingConcoctionMap.bodyForging, stacks: 5 },
  perfectItem: { ...dissolvingConcoctionPlusMap.bodyForging, stacks: 5 },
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
  name: 'Dissolving Concoction (I) Recipe',
  description: 'The recipe for a Dissolving Concoction suitable for a Body Forging cultivator.',
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'bodyForging',
  realmProgress: 'Early',
  difficulty: 'medium',
};

export const sickeningConcoctionIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...sickeningConcoctionMap.bodyForging, stacks: 5 },
  perfectItem: { ...sickeningConcoctionPlusMap.bodyForging, stacks: 5 },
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
  name: 'Sickening Concoction (I) Recipe',
  description: 'The recipe for a Sickening Concoction suitable for a Body Forging cultivator.',
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'bodyForging',
  realmProgress: 'Early',
  difficulty: 'medium',
};

export const enfeeblingConcoctionIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...enfeeblingConcoctionMap.bodyForging, stacks: 5 },
  perfectItem: { ...enfeeblingConcoctionPlusMap.bodyForging, stacks: 5 },
  ingredients: [
    {
      item: lesserSpiritGrass,
      quantity: 8,
    },
    {
      item: flaringYangBud,
      quantity: 3,
    },
  ],
  name: 'Enfeebling Concoction (I) Recipe',
  description: 'The recipe for an Enfeebling Concoction suitable for a Body Forging cultivator.',
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'bodyForging',
  realmProgress: 'Early',
  difficulty: 'easy',
};

export const spiritRendConcoctionIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...spiritRendConcoctionMap.bodyForging, stacks: 5 },
  perfectItem: { ...spiritRendConcoctionPlusMap.bodyForging, stacks: 5 },
  ingredients: [
    {
      item: lesserSpiritGrass,
      quantity: 5,
    },
    {
      item: netherJade,
      quantity: 2,
    },
  ],
  name: 'Spirit Rend Concoction (I) Recipe',
  description: 'The recipe for a Spirit Rend Concoction suitable for a Body Forging cultivator.',
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'bodyForging',
  realmProgress: 'Early',
  difficulty: 'medium',
};

export const toxicConcoctionIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...toxicConcoctionMap.bodyForging, stacks: 5 },
  perfectItem: { ...toxicConcoctionPlusMap.bodyForging, stacks: 5 },
  ingredients: [
    {
      item: lesserSpiritGrass,
      quantity: 5,
    },
    {
      item: flaringYangBud,
      quantity: 3,
    },
  ],
  name: 'Toxic Concoction (I) Recipe',
  description: 'The recipe for a Toxic Concoction suitable for a Body Forging cultivator.',
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'bodyForging',
  realmProgress: 'Early',
  difficulty: 'easy',
};

export const bfConcoctionRecipes = [
  bloodletConcoctionIRecipe,
  dissolvingConcoctionIRecipe,
  sickeningConcoctionIRecipe,
  enfeeblingConcoctionIRecipe,
  spiritRendConcoctionIRecipe,
  toxicConcoctionIRecipe,
];
