import { RecipeItem } from '../../../../types';
import {
  inscriptionRobeII,
  inscriptionRobeIII,
  inscriptionRobeIIIPlus,
  inscriptionRobeIIPlus,
  inscriptionRobeIV,
  inscriptionRobeIVPlus,
  inscriptionRobeIVS,
} from '../../clothing/inscriptionRobe';
import icon from '../../../../assets/item/recipe/clothingRecipe.png';
import { clothingBlankMap } from '../../material/clothingBlank';
import { thickFur, thinFur } from '../../material/fur';
import { crystallizedQi } from '../../material/crystallizedQi';
import { spiritCoreMap } from '../../material/spiritCore';
import { fragmentOfTheCourt, shardOfTheCourt } from '../../material/fragmentOfTheCourt';
import { gravitysilk } from '../../material/gravitySilk';

export const inscriptionRobeIIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: inscriptionRobeII,
  perfectItem: inscriptionRobeIIPlus,
  realmProgress: 'Middle',
  difficulty: `hard`,
  ingredients: [
    {
      item: clothingBlankMap.meridianOpening,
      quantity: 1,
    },
    {
      item: thinFur,
      quantity: 4,
    },
    {
      item: crystallizedQi,
      quantity: 1,
    },
    {
      item: spiritCoreMap.meridianOpening,
      quantity: 1,
    },
  ],
  name: 'Inscription Robe (II) Recipe',
  description: `A recipe for an ${inscriptionRobeII.name}.`,
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'meridianOpening',
};

export const inscriptionRobeIIIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: inscriptionRobeIII,
  perfectItem: inscriptionRobeIIIPlus,
  realmProgress: 'Middle',
  difficulty: `hard`,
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
      item: thickFur,
      quantity: 4,
    },
    {
      item: fragmentOfTheCourt,
      quantity: 1,
    },
  ],
  name: 'Inscription Robe (III) Recipe',
  description: `A recipe for an ${inscriptionRobeIII.name}.`,
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'qiCondensation',
};

export const inscriptionRobeIVRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: inscriptionRobeIV,
  perfectItem: inscriptionRobeIVPlus,
  sublimeItem: inscriptionRobeIVS,
  realmProgress: 'Middle',
  difficulty: `hard`,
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
      item: gravitysilk,
      quantity: 4,
    },
    {
      item: shardOfTheCourt,
      quantity: 1,
    },
  ],
  name: 'Inscription Robe (IV) Recipe',
  description: `A recipe for an ${inscriptionRobeIV.name}.`,
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'coreFormation',
};

export const inscriptionRobeRecipes = [
  inscriptionRobeIIRecipe,
  inscriptionRobeIIIRecipe,
  inscriptionRobeIVRecipe,
];
