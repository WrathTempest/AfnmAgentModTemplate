import icon from '../../../../assets/item/recipe/clothingRecipe.png';
import { RecipeItem } from '../../../../types/item';
import {
  lianjinBandolier,
  lianjinBandolierPlus,
  lianjinBandolierS,
} from '../../clothing/lianjinBandolier';
import { arcaneLilly } from '../../material/arcaneLilly';
import { clothingBlankMap } from '../../material/clothingBlank';
import { thickHide } from '../../material/hide';
import { thirstingFibers } from '../../material/thirstingFibers';

export const lianjinBandolierRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: lianjinBandolier,
  perfectItem: lianjinBandolierPlus,
  sublimeItem: lianjinBandolierS,
  ingredients: [
    { item: arcaneLilly, quantity: 3 },
    { item: thirstingFibers, quantity: 5 },
    { item: thickHide, quantity: 10 },
    { item: clothingBlankMap.coreFormation, quantity: 1 },
  ],
  name: `${lianjinBandolier.name} Recipe`,
  description: `A recipe for a ${lianjinBandolier.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'coreFormation',
  realmProgress: 'Late',
  difficulty: 'hard',
};
