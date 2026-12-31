import { RecipeItem } from '../../../../types';
import {
  wovenRemnant,
  wovenRemnantIII,
  wovenRemnantIIIPlus,
  wovenRemnantIV,
  wovenRemnantIVPlus,
  wovenRemnantPlus,
  wovenRemnantSIV,
} from '../../clothing/wovenRemnants';
import icon from '../../../../assets/item/recipe/clothingRecipe.png';
import { clothingBlankMap } from '../../material/clothingBlank';
import { spiritCoreMap } from '../../material/spiritCore';
import { twistedRemnant } from '../../tokens/twistedRemnant';

export const wovenRemnantRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...wovenRemnant, stacks: 1 },
  perfectItem: { ...wovenRemnantPlus, stacks: 1 },
  realmProgress: 'Middle',
  difficulty: 'hard',
  ingredients: [
    {
      item: clothingBlankMap.meridianOpening,
      quantity: 1,
    },
    {
      item: spiritCoreMap.meridianOpening,
      quantity: 2,
    },
    {
      item: twistedRemnant,
      quantity: 2,
    },
  ],
  name: `${wovenRemnant.name} Recipe`,
  description: `A recipe for a ${wovenRemnant.name}.`,
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'meridianOpening',
};

export const wovenRemnantIIIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...wovenRemnantIII, stacks: 1 },
  perfectItem: { ...wovenRemnantIIIPlus, stacks: 1 },
  realmProgress: 'Middle',
  difficulty: 'hard',
  ingredients: [
    {
      item: clothingBlankMap.qiCondensation,
      quantity: 1,
    },
    {
      item: spiritCoreMap.qiCondensation,
      quantity: 2,
    },
    {
      item: twistedRemnant,
      quantity: 2,
    },
  ],
  name: `${wovenRemnantIII.name} Recipe`,
  description: `A recipe for a ${wovenRemnantIII.name}.`,
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'qiCondensation',
};

export const wovenRemnantIVRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...wovenRemnantIV, stacks: 1 },
  perfectItem: { ...wovenRemnantIVPlus, stacks: 1 },
  sublimeItem: { ...wovenRemnantSIV, stacks: 1 },
  realmProgress: 'Middle',
  difficulty: 'hard',
  ingredients: [
    {
      item: clothingBlankMap.coreFormation,
      quantity: 1,
    },
    {
      item: spiritCoreMap.coreFormation,
      quantity: 2,
    },
    {
      item: twistedRemnant,
      quantity: 2,
    },
  ],
  name: `${wovenRemnantIV.name} Recipe`,
  description: `A recipe for a ${wovenRemnantIV.name}.`,
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'coreFormation',
};

export const wovenRemnantRecipes = [
  wovenRemnantRecipe,
  wovenRemnantIIIRecipe,
  wovenRemnantIVRecipe,
];
