import icon from '../../../../assets/item/recipe/clothingRecipe.png';
import { RecipeItem } from '../../../../types/item';
import {
  thunderousBloodmistPlate,
  thunderousBloodmistPlatePlus,
  thunderousBloodmistPlateS,
} from '../../clothing/thunderousBloodmistPlate';
import { arcWisp } from '../../material/arcWisp';
import { armourBlankMap } from '../../material/armourBlank';
import { crimsonDewFlower } from '../../material/crimsonDewFlower';
import { zongshiIngot } from '../../material/zongshiIngot';

export const thunderousBloodmistPlateRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: thunderousBloodmistPlate,
  perfectItem: thunderousBloodmistPlatePlus,
  sublimeItem: thunderousBloodmistPlateS,
  ingredients: [
    { item: arcWisp, quantity: 1 },
    { item: crimsonDewFlower, quantity: 10 },
    { item: zongshiIngot, quantity: 10 },
    { item: armourBlankMap.coreFormation, quantity: 1 },
  ],
  name: `${thunderousBloodmistPlate.name} Recipe`,
  description: `A recipe for a ${thunderousBloodmistPlate.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'coreFormation',
  realmProgress: 'Late',
  difficulty: 'veryhard',
};
