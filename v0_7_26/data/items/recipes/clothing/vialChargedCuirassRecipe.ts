import { RecipeItem } from '../../../../types/item';

import icon from '../../../../assets/item/recipe/clothingRecipe.png';
import { armourBlankMap } from '../../material/armourBlank';
import {
  vialChargedCuirassIV,
  vialChargedCuirassPlusIV,
  vialChargedCuirassSIV,
} from '../../clothing/vialChargedCuirass';
import { realmbreakerCoreMap } from '../../material/realmbreakerCore';
import { pressureEssenceCrystal } from '../../material/pressureEssenceCrystal';
import { zongshiIngot } from '../../material/zongshiIngot';

export const vialChargedCuirassIVRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: vialChargedCuirassIV,
  perfectItem: vialChargedCuirassPlusIV,
  sublimeItem: vialChargedCuirassSIV,
  ingredients: [
    { item: armourBlankMap.coreFormation, quantity: 1 },
    { item: realmbreakerCoreMap.coreFormation, quantity: 1 },
    { item: pressureEssenceCrystal, quantity: 2 },
    { item: zongshiIngot, quantity: 10 },
  ],
  name: `${vialChargedCuirassIV.name} Recipe`,
  description: `A recipe for an ${vialChargedCuirassIV.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'coreFormation',
  realmProgress: 'Late',
  difficulty: 'hard',
};

export const vialChargedCuirassRecipes = [vialChargedCuirassIVRecipe];
