import { RecipeItem } from '../../../../types';
import { talismanBlankMap } from '../../material/talismanBlank';
import { dawnTalismanIII, dawnTalismanPlusIII } from '../../talisman/dawnTalisman';
import icon from '../../../../assets/item/recipe/talismanRecipe.png';
import { fragmentOfTheCourt } from '../../material/fragmentOfTheCourt';
import { fragmentOfTheRuler } from '../../material/fragmentOfTheRuler';

export const dawnTalismanIIIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: dawnTalismanIII,
  perfectItem: dawnTalismanPlusIII,
  realmProgress: 'Middle',
  difficulty: 'hard',
  ingredients: [
    {
      item: fragmentOfTheRuler,
      quantity: 1,
    },
    {
      item: talismanBlankMap.qiCondensation,
      quantity: 1,
    },
    {
      item: fragmentOfTheCourt,
      quantity: 2,
    },
  ],
  name: 'Dawn Talisman (III) Recipe',
  description: 'A recipe for a Dawn Talisman (III), suitable for a Qi Condensation cultivator.',
  icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'qiCondensation',
};

export const dawnTalismanRecipes = [dawnTalismanIIIRecipe];
