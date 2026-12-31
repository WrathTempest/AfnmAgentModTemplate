import { RecipeItem } from '../../../../types';
import {
  refinedSoulIII,
  refinedSoulIV,
  refinedSoulV,
  refinedSoulPerfectIII,
  refinedSoulPerfectIV,
  refinedSoulPerfectV,
  refinedSoulSublimeIII,
  refinedSoulSublimeIV,
  refinedSoulSublimeV,
} from '../../treasure/refinedSoul';

import icon from '../../../../assets/item/recipe/breakthroughRecipe.png';
import { whispOfPower } from '../../breakthrough/bodyForgingBrain';

export const refinedSoulRecipeIII: RecipeItem = {
  kind: 'recipe',
  baseItem: refinedSoulIII,
  perfectItem: refinedSoulPerfectIII,
  sublimeItem: refinedSoulSublimeIII,
  ingredients: [
    {
      item: whispOfPower,
      quantity: 1,
    },
  ],
  name: refinedSoulIII.name + ' Recipe',
  description: '',
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'qiCondensation',
  realmProgress: 'Late',
  difficulty: 'veryhard',
  hideFromCompendium: true,
};

export const refinedSoulRecipeIV: RecipeItem = {
  kind: 'recipe',
  baseItem: refinedSoulIV,
  perfectItem: refinedSoulPerfectIV,
  sublimeItem: refinedSoulSublimeIV,
  ingredients: [
    {
      item: whispOfPower,
      quantity: 1,
    },
  ],
  name: refinedSoulIV.name + ' Recipe',
  description: '',
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'coreFormation',
  realmProgress: 'Late',
  difficulty: 'veryhard',
  hideFromCompendium: true,
};

export const refinedSoulRecipeV: RecipeItem = {
  kind: 'recipe',
  baseItem: refinedSoulV,
  perfectItem: refinedSoulPerfectV,
  sublimeItem: refinedSoulSublimeV,
  ingredients: [
    {
      item: whispOfPower,
      quantity: 1,
    },
  ],
  name: refinedSoulV.name + ' Recipe',
  description: '',
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'pillarCreation',
  realmProgress: 'Late',
  difficulty: 'veryhard',
  hideFromCompendium: true,
};

export const refinedSoulRecipes = [refinedSoulRecipeIII, refinedSoulRecipeIV, refinedSoulRecipeV];
