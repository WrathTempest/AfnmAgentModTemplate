import { RecipeItem } from '../../../../types/item';

import icon from '../../../../assets/item/recipe/materialRecipe.png';
import {
  distillationVialIII,
  distillationVialIV,
  distillationVialV,
  refinementCrucible,
} from '../../material/distillationVial';
import { goldsand } from '../../material/gold';
import { shadowMote } from '../../material/shadowMote';
import { marbledScale } from '../../material/scale';
import { millstoneHerb } from '../../material/millstoneHerb';

export const distillationVialIIIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...distillationVialIII, stacks: 3 },
  perfectItem: { ...distillationVialIII, stacks: 5 },
  ingredients: [
    {
      item: goldsand,
      quantity: 6,
    },
  ],
  name: `${distillationVialIII.name} Recipe`,
  description: `A recipe for a ${distillationVialIII.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'qiCondensation',
  realmProgress: 'Early',
  difficulty: 'medium',
};

export const distillationVialIVRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...distillationVialIV, stacks: 3 },
  perfectItem: { ...distillationVialIV, stacks: 5 },
  ingredients: [
    {
      item: shadowMote,
      quantity: 6,
    },
  ],
  name: `${distillationVialIV.name} Recipe`,
  description: `A recipe for a ${distillationVialIV.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'coreFormation',
  realmProgress: 'Early',
  difficulty: 'medium',
};

export const distillationVialVRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...distillationVialV, stacks: 3 },
  perfectItem: { ...distillationVialV, stacks: 5 },
  ingredients: [
    {
      item: shadowMote,
      quantity: 5,
    },
    {
      item: goldsand,
      quantity: 5,
    },
    {
      item: marbledScale,
      quantity: 1,
    },
  ],
  name: `${distillationVialV.name} Recipe`,
  description: `A recipe for a ${distillationVialV.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'pillarCreation',
  realmProgress: 'Early',
  difficulty: 'medium',
};

export const refinementCrucibleRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...refinementCrucible, stacks: 3 },
  perfectItem: { ...refinementCrucible, stacks: 5 },
  ingredients: [
    {
      item: millstoneHerb,
      quantity: 3,
    },
  ],
  name: `${refinementCrucible.name} Recipe`,
  description: `A recipe for a ${refinementCrucible.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'lifeFlourishing',
  realmProgress: 'Early',
  difficulty: 'medium',
};

export const distillationVialRecipes = [
  distillationVialIIIRecipe,
  distillationVialIVRecipe,
  distillationVialVRecipe,
  refinementCrucibleRecipe,
];
