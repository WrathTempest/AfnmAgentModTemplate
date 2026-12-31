import { RecipeItem } from '../../../../types';
import {
  skydrawnRemnant,
  skydrawnRemnantIII,
  skydrawnRemnantIIIPlus,
  skydrawnRemnantIV,
  skydrawnRemnantIVPlus,
  skydrawnRemnantIVS,
  skydrawnRemnantPlus,
} from '../../clothing/skydrawnRemnant';
import icon from '../../../../assets/item/recipe/clothingRecipe.png';
import { clothingBlankMap } from '../../material/clothingBlank';
import { spiritCoreMap } from '../../material/spiritCore';
import { twistedRemnant } from '../../tokens/twistedRemnant';

export const skydrawnRemnantRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...skydrawnRemnant, stacks: 1 },
  perfectItem: { ...skydrawnRemnantPlus, stacks: 1 },
  realmProgress: 'Middle',
  difficulty: 'hard',
  ingredients: [
    {
      item: clothingBlankMap.meridianOpening,
      quantity: 1,
    },
    {
      item: spiritCoreMap.meridianOpening,
      quantity: 1,
    },
    {
      item: twistedRemnant,
      quantity: 3,
    },
  ],
  name: `${skydrawnRemnant.name} Recipe`,
  description: `A recipe for a ${skydrawnRemnant.name}.`,
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'meridianOpening',
};

export const skydrawnRemnantIIIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...skydrawnRemnantIII, stacks: 1 },
  perfectItem: { ...skydrawnRemnantIIIPlus, stacks: 1 },
  realmProgress: 'Middle',
  difficulty: 'hard',
  ingredients: [
    {
      item: clothingBlankMap.qiCondensation,
      quantity: 1,
    },
    {
      item: spiritCoreMap.qiCondensation,
      quantity: 1,
    },
    {
      item: twistedRemnant,
      quantity: 3,
    },
  ],
  name: `${skydrawnRemnantIII.name} Recipe`,
  description: `A recipe for a ${skydrawnRemnantIII.name}.`,
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'qiCondensation',
};

export const skydrawnRemnantIVRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...skydrawnRemnantIV, stacks: 1 },
  perfectItem: { ...skydrawnRemnantIVPlus, stacks: 1 },
  sublimeItem: { ...skydrawnRemnantIVS, stacks: 1 },
  realmProgress: 'Middle',
  difficulty: 'hard',
  ingredients: [
    {
      item: clothingBlankMap.coreFormation,
      quantity: 1,
    },
    {
      item: spiritCoreMap.coreFormation,
      quantity: 1,
    },
    {
      item: twistedRemnant,
      quantity: 3,
    },
  ],
  name: `${skydrawnRemnantIV.name} Recipe`,
  description: `A recipe for a ${skydrawnRemnantIV.name}.`,
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'coreFormation',
};

export const skydrawnRemnantRecipes = [
  skydrawnRemnantRecipe,
  skydrawnRemnantIIIRecipe,
  skydrawnRemnantIVRecipe,
];
