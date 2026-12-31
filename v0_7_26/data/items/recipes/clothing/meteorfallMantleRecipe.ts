import { RecipeItem } from '../../../../types/item';
import icon from '../../../../assets/item/recipe/clothingRecipe.png';
import {
  meteorfallMantle,
  meteorfallMantlePlus,
  meteorfallMantleS,
} from '../../clothing/meteorfallMantle';
import { armourBlankMap } from '../../material/armourBlank';
import { deadQiCrystal } from '../../material/deadQiCrystal';
import { vividScaleShard } from '../../material/refinedMonsterParts';

export const meteorfallMantleRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: meteorfallMantle,
  perfectItem: meteorfallMantlePlus,
  sublimeItem: meteorfallMantleS,
  ingredients: [
    { item: deadQiCrystal, quantity: 4 },
    { item: vividScaleShard, quantity: 5 },
    { item: armourBlankMap.lifeFlourishing, quantity: 1 },
  ],
  name: `${meteorfallMantle.name} Recipe`,
  description: `A recipe for a ${meteorfallMantle.name}.`,
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'lifeFlourishing',
  realmProgress: 'Late',
  difficulty: 'veryhard',
};
