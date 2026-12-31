import { RecipeItem } from '../../../../types/item';

import icon from '../../../../assets/item/recipe/blankRecipe.png';
import { marbledHide, thickHide, thinHide, vividHide } from '../../material/hide';
import { marbledFur, thickFur, thinFur, vividFur } from '../../material/fur';
import { clothingBlankMap } from '../../material/clothingBlank';

export const clothingBlankIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: clothingBlankMap.bodyForging,
  perfectItem: { ...clothingBlankMap.bodyForging, stacks: 2 },
  ingredients: [
    {
      item: thinHide,
      quantity: 3,
    },
    {
      item: thinFur,
      quantity: 3,
    },
  ],
  name: 'Clothing Blank (I) Recipe',
  description: 'A recipe for a Clothing Blank (I)',
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'bodyForging',
  realmProgress: 'Middle',
  difficulty: 'medium',
};

export const clothingBlankIIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: clothingBlankMap.meridianOpening,
  perfectItem: { ...clothingBlankMap.meridianOpening, stacks: 2 },
  ingredients: [
    {
      item: thinHide,
      quantity: 9,
    },
    {
      item: thinFur,
      quantity: 9,
    },
  ],
  name: 'Clothing Blank (II) Recipe',
  description: 'A recipe for a Clothing Blank (II)',
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'meridianOpening',
  realmProgress: 'Middle',
  difficulty: 'medium',
};

export const clothingBlankIIIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: clothingBlankMap.qiCondensation,
  perfectItem: { ...clothingBlankMap.qiCondensation, stacks: 2 },
  ingredients: [
    {
      item: thickHide,
      quantity: 3,
    },
    {
      item: thickFur,
      quantity: 3,
    },
  ],
  name: 'Clothing Blank (III) Recipe',
  description: 'A recipe for a Clothing Blank (III)',
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'qiCondensation',
  realmProgress: 'Middle',
  difficulty: 'medium',
};

export const clothingBlankIVRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: clothingBlankMap.coreFormation,
  perfectItem: { ...clothingBlankMap.coreFormation, stacks: 2 },
  ingredients: [
    {
      item: thickHide,
      quantity: 9,
    },
    {
      item: thickFur,
      quantity: 9,
    },
  ],
  name: 'Clothing Blank (IV) Recipe',
  description: 'A recipe for a Clothing Blank (IV)',
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'coreFormation',
  realmProgress: 'Middle',
  difficulty: 'medium',
};

export const clothingBlankVRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: clothingBlankMap.pillarCreation,
  perfectItem: { ...clothingBlankMap.pillarCreation, stacks: 2 },
  ingredients: [
    {
      item: marbledHide,
      quantity: 5,
    },
    {
      item: marbledFur,
      quantity: 5,
    },
  ],
  name: 'Clothing Blank (V) Recipe',
  description: 'A recipe for a Clothing Blank (V)',
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'pillarCreation',
  realmProgress: 'Middle',
  difficulty: 'medium',
};

export const clothingBlankVIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: clothingBlankMap.lifeFlourishing,
  perfectItem: { ...clothingBlankMap.lifeFlourishing, stacks: 2 },
  ingredients: [
    {
      item: vividHide,
      quantity: 5,
    },
    {
      item: vividFur,
      quantity: 5,
    },
  ],
  name: 'Clothing Blank (VI) Recipe',
  description: 'A recipe for a Clothing Blank (VI)',
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'lifeFlourishing',
  realmProgress: 'Middle',
  difficulty: 'medium',
};

export const clothingBlankRecipes = [
  clothingBlankIRecipe,
  clothingBlankIIRecipe,
  clothingBlankIIIRecipe,
  clothingBlankIVRecipe,
  clothingBlankVRecipe,
  clothingBlankVIRecipe,
];
