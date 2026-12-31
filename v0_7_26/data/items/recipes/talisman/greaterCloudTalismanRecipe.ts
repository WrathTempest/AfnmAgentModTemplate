import { RecipeItem } from '../../../../types';
import icon from '../../../../assets/item/recipe/talismanRecipe.png';
import {
  basicCloudTalismanIII,
  greaterCloudTalismanIII,
  greaterCloudTalismanPlusIII,
} from '../../talisman/cloudTalisman';
import { talismanBlankMap } from '../../material/talismanBlank';
import { shimmeringCopperite } from '../../material/copper';

export const greaterCloudTalismanIIIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: greaterCloudTalismanIII,
  perfectItem: greaterCloudTalismanPlusIII,
  realmProgress: 'Middle',
  difficulty: 'hard',
  ingredients: [
    {
      item: basicCloudTalismanIII,
      quantity: 1,
    },
    {
      item: talismanBlankMap.qiCondensation,
      quantity: 1,
    },
    {
      item: shimmeringCopperite,
      quantity: 1,
    },
  ],
  name: 'Greater Cloud Talisman (III) Recipe',
  description:
    'A recipe for a Greater Cloud Talisman (III), suitable for a Qi Condensation cultivator.',
  icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'qiCondensation',
};

export const greaterCloudTalismanRecipes = [greaterCloudTalismanIIIRecipe];
