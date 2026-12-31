import { RecipeItem } from '../../../../types';

import icon from '../../../../assets/item/recipe/breakthroughRecipe.png';
import { condensedQiElixirMap, sublimeCondensedQiElixirIII } from '../../elixir/condensedQiElixir';
import { fleshIncinerationPill } from '../../breakthrough/bodyForgingPill';

export const naturalElixirRecipeIII: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...condensedQiElixirMap.qiCondensation, stacks: 5 },
  perfectItem: { ...condensedQiElixirMap.qiCondensation, stacks: 10 },
  sublimeItem: sublimeCondensedQiElixirIII,
  ingredients: [
    {
      item: fleshIncinerationPill,
      quantity: 1,
    },
  ],
  name: 'Natural Elixir Recipe (III)',
  description: '',
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'qiCondensation',
  realmProgress: 'Late',
  difficulty: 'veryhard',
  hideFromCompendium: true,
};

export const naturalElixirRecipeIV: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...condensedQiElixirMap.coreFormation, stacks: 5 },
  perfectItem: { ...condensedQiElixirMap.coreFormation, stacks: 10 },
  sublimeItem: { ...condensedQiElixirMap.coreFormation, stacks: 15 },
  ingredients: [
    {
      item: fleshIncinerationPill,
      quantity: 1,
    },
  ],
  name: 'Natural Elixir Recipe (IV)',
  description: '',
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'coreFormation',
  realmProgress: 'Late',
  difficulty: 'veryhard',
  hideFromCompendium: true,
};

export const naturalElixirRecipeV: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...condensedQiElixirMap.pillarCreation, stacks: 5 },
  perfectItem: { ...condensedQiElixirMap.pillarCreation, stacks: 10 },
  sublimeItem: { ...condensedQiElixirMap.pillarCreation, stacks: 15 },
  ingredients: [
    {
      item: fleshIncinerationPill,
      quantity: 1,
    },
  ],
  name: 'Natural Elixir Recipe (V)',
  description: '',
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'pillarCreation',
  realmProgress: 'Late',
  difficulty: 'veryhard',
  hideFromCompendium: true,
};

export const naturalElixirRecipes = [
  naturalElixirRecipeIII,
  naturalElixirRecipeIV,
  naturalElixirRecipeV,
];
