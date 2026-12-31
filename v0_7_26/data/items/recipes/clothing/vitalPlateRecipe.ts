import { RecipeItem } from '../../../../types/item';

import icon from '../../../../assets/item/recipe/clothingRecipe.png';
import { coldIron } from '../../material/iron';
import {
  vitalPlateII,
  vitalPlateIII,
  vitalPlatePlusII,
  vitalPlatePlusIII,
} from '../../clothing/vitalPlate';
import { thickFur, thinFur } from '../../material/fur';
import { armourBlankMap } from '../../material/armourBlank';
import { deepCopper } from '../../material/copper';

export const vitalPlateRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: vitalPlateII,
  perfectItem: vitalPlatePlusII,
  ingredients: [
    { item: coldIron, quantity: 3 },
    { item: armourBlankMap.meridianOpening, quantity: 1 },
    { item: thinFur, quantity: 3 },
  ],
  name: 'Vital Plate (II) Recipe',
  description: 'A recipe for Vital Plate (II) armour.',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'meridianOpening',
  realmProgress: 'Middle',
  difficulty: 'hard',
};

export const vitalPlateIIIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: vitalPlateIII,
  perfectItem: vitalPlatePlusIII,
  ingredients: [
    { item: deepCopper, quantity: 8 },
    { item: armourBlankMap.qiCondensation, quantity: 1 },
    { item: thickFur, quantity: 3 },
  ],
  name: 'Vital Plate (III) Recipe',
  description: 'A recipe for Vital Plate (III) armour.',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'qiCondensation',
  realmProgress: 'Middle',
  difficulty: 'hard',
};

export const vitalPlateRecipes = [vitalPlateRecipe, vitalPlateIIIRecipe];
