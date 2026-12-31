import icon from '../../../../assets/item/recipe/clothingRecipe.png';
import { RecipeItem } from '../../../../types/item';
import {
  compressedPlate,
  compressedPlatePlus,
  compressedPlateS,
} from '../../clothing/compressedPlate';
import { armourBlankMap } from '../../material/armourBlank';
import { pressureEssenceCrystal } from '../../material/pressureEssenceCrystal';
import { resonanceQuartz } from '../../material/resonanceQuartz';
import { zongshiIngot } from '../../material/zongshiIngot';

export const compressedPlateRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: compressedPlate,
  perfectItem: compressedPlatePlus,
  sublimeItem: compressedPlateS,
  ingredients: [
    { item: pressureEssenceCrystal, quantity: 5 },
    { item: zongshiIngot, quantity: 10 },
    { item: resonanceQuartz, quantity: 10 },
    { item: armourBlankMap.coreFormation, quantity: 1 },
  ],
  name: `${compressedPlate.name} Recipe`,
  description: `A recipe for a ${compressedPlate.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'coreFormation',
  realmProgress: 'Late',
  difficulty: 'hard',
};
