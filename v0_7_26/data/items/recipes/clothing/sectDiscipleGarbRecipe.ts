import icon from '../../../../assets/item/recipe/clothingRecipe.png';
import { RecipeItem } from '../../../../types/item';
import { sectDiscipleGarbMap, sectDiscipleGarbPlusMap } from '../../clothing/sectDiscipleGarb';
import { clothingBlankMap } from '../../material/clothingBlank';
import { netherJade, pureDragonJade } from '../../material/jade';

export const sectDiscipleGarbIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: sectDiscipleGarbMap.bodyForging,
  perfectItem: sectDiscipleGarbPlusMap.bodyForging,
  ingredients: [
    { item: clothingBlankMap.bodyForging, quantity: 1 },
    { item: netherJade, quantity: 1 },
  ],
  name: 'Sect Disciple Garb (I) Recipe',
  description: 'A recipe for Sect Disciple clothing.',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'bodyForging',
  realmProgress: 'Middle',
  difficulty: 'medium',
};

export const sectDiscipleGarbIIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: sectDiscipleGarbMap.meridianOpening,
  perfectItem: sectDiscipleGarbPlusMap.meridianOpening,
  ingredients: [
    { item: clothingBlankMap.meridianOpening, quantity: 1 },
    { item: netherJade, quantity: 5 },
  ],
  name: 'Sect Disciple Garb (II) Recipe',
  description: 'A recipe for Sect Disciple clothing.',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'meridianOpening',
  realmProgress: 'Early',
  difficulty: 'hard',
};

export const sectDiscipleGarbIIIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: sectDiscipleGarbMap.qiCondensation,
  perfectItem: sectDiscipleGarbPlusMap.qiCondensation,
  ingredients: [
    { item: clothingBlankMap.qiCondensation, quantity: 1 },
    { item: pureDragonJade, quantity: 2 },
  ],
  name: 'Sect Disciple Garb (III) Recipe',
  description: 'A recipe for Sect Disciple clothing.',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'qiCondensation',
  realmProgress: 'Early',
  difficulty: 'hard',
};

export const sectDiscipleGarbRecipes = [
  sectDiscipleGarbIRecipe,
  sectDiscipleGarbIIRecipe,
  sectDiscipleGarbIIIRecipe,
];
