import icon from '../../../../assets/item/recipe/clothingRecipe.png';
import { RecipeItem } from '../../../../types/item';
import {
  pureLianjinBandolier,
  pureLianjinBandolierPlus,
  pureLianjinBandolierS,
} from '../../clothing/pureLianjinBandolier';
import { clothingBlankMap } from '../../material/clothingBlank';
import { vividHideEssence, vividFurEssence } from '../../material/refinedMonsterParts';
import { veinweaveFlax } from '../../material/veinweaveFlax';

export const pureLianjinBandolierRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: pureLianjinBandolier,
  perfectItem: pureLianjinBandolierPlus,
  sublimeItem: pureLianjinBandolierS,
  ingredients: [
    { item: vividHideEssence, quantity: 9 },
    { item: vividFurEssence, quantity: 9 },
    { item: veinweaveFlax, quantity: 1 },
    { item: clothingBlankMap.lifeFlourishing, quantity: 1 },
  ],
  name: `${pureLianjinBandolier.name} Recipe`,
  description: `A recipe for a ${pureLianjinBandolier.name}.`,
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'lifeFlourishing',
  realmProgress: 'Late',
  difficulty: 'veryhard',
};
