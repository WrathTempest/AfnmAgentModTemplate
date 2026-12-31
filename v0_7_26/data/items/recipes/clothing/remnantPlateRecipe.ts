import { RecipeItem } from '../../../../types';
import {
  remnantPlate,
  remnantPlateIII,
  remnantPlateIIIPlus,
  remnantPlateIV,
  remnantPlateIVPlus,
  remnantPlatePlus,
  remnantPlateSIV,
} from '../../clothing/remnantPlate';
import icon from '../../../../assets/item/recipe/clothingRecipe.png';
import { armourBlankMap } from '../../material/armourBlank';
import { spiritCoreMap } from '../../material/spiritCore';
import { twistedRemnant } from '../../tokens/twistedRemnant';

export const remnantPlateRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...remnantPlate, stacks: 1 },
  perfectItem: { ...remnantPlatePlus, stacks: 1 },
  realmProgress: 'Middle',
  difficulty: 'hard',
  ingredients: [
    {
      item: armourBlankMap.meridianOpening,
      quantity: 1,
    },
    {
      item: spiritCoreMap.meridianOpening,
      quantity: 1,
    },
    {
      item: twistedRemnant,
      quantity: 5,
    },
  ],
  name: `${remnantPlate.name} Recipe`,
  description: `A recipe for a ${remnantPlate.name}.`,
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'meridianOpening',
};

export const remnantPlateIIIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...remnantPlateIII, stacks: 1 },
  perfectItem: { ...remnantPlateIIIPlus, stacks: 1 },
  realmProgress: 'Middle',
  difficulty: 'hard',
  ingredients: [
    {
      item: armourBlankMap.qiCondensation,
      quantity: 1,
    },
    {
      item: spiritCoreMap.qiCondensation,
      quantity: 1,
    },
    {
      item: twistedRemnant,
      quantity: 5,
    },
  ],
  name: `${remnantPlateIII.name} Recipe`,
  description: `A recipe for a ${remnantPlateIII.name}.`,
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'qiCondensation',
};

export const remnantPlateIVRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...remnantPlateIV, stacks: 1 },
  perfectItem: { ...remnantPlateIVPlus, stacks: 1 },
  sublimeItem: { ...remnantPlateSIV, stacks: 1 },
  realmProgress: 'Middle',
  difficulty: 'hard',
  ingredients: [
    {
      item: armourBlankMap.coreFormation,
      quantity: 1,
    },
    {
      item: spiritCoreMap.coreFormation,
      quantity: 1,
    },
    {
      item: twistedRemnant,
      quantity: 5,
    },
  ],
  name: `${remnantPlateIV.name} Recipe`,
  description: `A recipe for a ${remnantPlateIV.name}.`,
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'coreFormation',
};

export const remnantPlateRecipes = [
  remnantPlateRecipe,
  remnantPlateIIIRecipe,
  remnantPlateIVRecipe,
];
