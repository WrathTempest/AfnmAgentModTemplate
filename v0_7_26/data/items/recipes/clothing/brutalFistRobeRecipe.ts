import { RecipeItem } from '../../../../types/item';
import {
  brutalFistRobeII,
  brutalFistRobeIII,
  brutalFistRobePlusII,
  brutalFistRobePlusIII,
} from '../../clothing/brutalFistRobe';

import icon from '../../../../assets/item/recipe/clothingRecipe.png';
import { oceanNephrite } from '../../material/nephrite';
import { thickHide, thinHide } from '../../material/hide';
import { clothingBlankMap } from '../../material/clothingBlank';
import { shimmeringCopperite } from '../../material/copper';

export const brutalFistRobeIIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: brutalFistRobeII,
  perfectItem: brutalFistRobePlusII,
  ingredients: [
    { item: clothingBlankMap.meridianOpening, quantity: 1 },
    { item: oceanNephrite, quantity: 3 },
    { item: thinHide, quantity: 6 },
  ],
  name: 'Brutal Fist Robe (II) Recipe',
  description: 'A recipe for a Brutal Fist Robe (II).',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'meridianOpening',
  realmProgress: 'Late',
  difficulty: 'medium',
};

export const brutalFistRobeIIIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: brutalFistRobeIII,
  perfectItem: brutalFistRobePlusIII,
  ingredients: [
    { item: clothingBlankMap.qiCondensation, quantity: 1 },
    { item: shimmeringCopperite, quantity: 3 },
    { item: thickHide, quantity: 4 },
  ],
  name: 'Brutal Fist Robe (III) Recipe',
  description: 'A recipe for a Brutal Fist Robe (III).',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'qiCondensation',
  realmProgress: 'Late',
  difficulty: 'medium',
};

export const brutalFistRobeRecipes = [brutalFistRobeIIRecipe, brutalFistRobeIIIRecipe];
