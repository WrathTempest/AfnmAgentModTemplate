import { RecipeItem } from '../../../../types/item';

import icon from '../../../../assets/item/recipe/clothingRecipe.png';
import { voidPlate, voidPlatePlus, voidPlateS } from '../../clothing/voidPlate';
import { armourBlankMap } from '../../material/armourBlank';
import { voidEssenceCrystal } from '../../material/pressureEssenceCrystal';
import { coreZongshiIngot } from '../../material/zongshiIngot';
import { vividHideEssence } from '../../material/refinedMonsterParts';

export const voidPlateRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: voidPlate,
  perfectItem: voidPlatePlus,
  sublimeItem: voidPlateS,
  ingredients: [
    { item: voidEssenceCrystal, quantity: 3 },
    { item: coreZongshiIngot, quantity: 8 },
    { item: vividHideEssence, quantity: 5 },
    { item: armourBlankMap.lifeFlourishing, quantity: 1 },
  ],
  name: `${voidPlate.name} Recipe`,
  description: `A recipe for a ${voidPlate.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'lifeFlourishing',
  realmProgress: 'Late',
  difficulty: 'hard',
};
