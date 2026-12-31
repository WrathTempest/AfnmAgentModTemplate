import { RecipeItem } from '../../../../types';
import icon from '../../../../assets/item/recipe/talismanRecipe.png';
import { talismanBlankMap } from '../../material/talismanBlank';
import {
  blossomSurgeTalismanIII,
  blossomSurgeTalismanPlusIII,
} from '../../talisman/blossomSurgeTalisman';
import { fragrantBlossomTalismanIII } from '../../talisman/fragrantBlossomTalisman';
import { trueflameOrchid } from '../../material/trueflameOrchid';

export const blossomSurgeTalismanIIIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: blossomSurgeTalismanIII,
  perfectItem: blossomSurgeTalismanPlusIII,
  realmProgress: 'Middle',
  difficulty: 'hard',
  ingredients: [
    {
      item: fragrantBlossomTalismanIII,
      quantity: 1,
    },
    {
      item: talismanBlankMap.qiCondensation,
      quantity: 1,
    },
    {
      item: trueflameOrchid,
      quantity: 1,
    },
  ],
  name: 'Blossom Surge Talisman (III) Recipe',
  description:
    'A recipe for a Blossom Surge Talisman (III), suitable for a Qi Condensation cultivator.',
  icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'qiCondensation',
};

export const blossomSurgeTalismanRecipes = [blossomSurgeTalismanIIIRecipe];
