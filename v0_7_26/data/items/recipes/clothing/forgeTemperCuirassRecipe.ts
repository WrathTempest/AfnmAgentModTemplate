import { RecipeItem } from '../../../../types/item';
import icon from '../../../../assets/item/recipe/clothingRecipe.png';
import {
  forgeTemperCuirass,
  forgeTemperCuirassPlus,
  forgeTemperCuirassS,
} from '../../clothing/forgeTemperCuirass';
import { armourBlankMap } from '../../material/armourBlank';
import { soulboneSliver } from '../../material/soulboneSliver';
import { vividScaleShard } from '../../material/refinedMonsterParts';

export const forgeTemperCuirassRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: forgeTemperCuirass,
  perfectItem: forgeTemperCuirassPlus,
  sublimeItem: forgeTemperCuirassS,
  ingredients: [
    { item: soulboneSliver, quantity: 4 },
    { item: vividScaleShard, quantity: 5 },
    { item: armourBlankMap.lifeFlourishing, quantity: 1 },
  ],
  name: `${forgeTemperCuirass.name} Recipe`,
  description: `A recipe for a ${forgeTemperCuirass.name}.`,
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'lifeFlourishing',
  realmProgress: 'Late',
  difficulty: 'veryhard',
};
