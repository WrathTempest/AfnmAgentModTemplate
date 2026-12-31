import icon from '../../../../assets/item/recipe/clothingRecipe.png';
import { RecipeItem } from '../../../../types/item';
import {
  goldenTigerGauntlets,
  goldenTigerGauntletsPlus,
  goldenTigerGauntletsS,
} from '../../clothing/goldenTigerGauntlets';
import { armourBlankMap } from '../../material/armourBlank';
import { aureateCore } from '../../material/aureateCore';
import { resonanceQuartz } from '../../material/resonanceQuartz';
import { zongshiIngot } from '../../material/zongshiIngot';

export const goldenTigerGauntletsRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: goldenTigerGauntlets,
  perfectItem: goldenTigerGauntletsPlus,
  sublimeItem: goldenTigerGauntletsS,
  ingredients: [
    { item: aureateCore, quantity: 1 },
    { item: zongshiIngot, quantity: 10 },
    { item: resonanceQuartz, quantity: 10 },
    { item: armourBlankMap.coreFormation, quantity: 1 },
  ],
  name: `${goldenTigerGauntlets.name} Recipe`,
  description: `A recipe for a ${goldenTigerGauntlets.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'coreFormation',
  realmProgress: 'Late',
  difficulty: 'veryhard',
};
