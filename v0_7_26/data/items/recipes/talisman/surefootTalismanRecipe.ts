import { RecipeItem } from '../../../../types';
import { surefootTalismanIII, surefootTalismanPlusIII } from '../../talisman/surefootTalisman';
import icon from '../../../../assets/item/recipe/talismanRecipe.png';
import { flowTalismanIII } from '../../talisman/flowTalisman';
import { talismanBlankMap } from '../../material/talismanBlank';
import { pureDragonJade } from '../../material/jade';

export const surefootTalismanIIIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: surefootTalismanIII,
  perfectItem: surefootTalismanPlusIII,
  realmProgress: 'Middle',
  difficulty: 'hard',
  ingredients: [
    {
      item: flowTalismanIII,
      quantity: 1,
    },
    {
      item: talismanBlankMap.qiCondensation,
      quantity: 1,
    },
    {
      item: pureDragonJade,
      quantity: 1,
    },
  ],
  name: 'Surefoot Talisman (III) Recipe',
  description: 'A recipe for a Surefoot Talisman (III), suitable for a Qi Condensation cultivator.',
  icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'qiCondensation',
};

export const surefootTalismanRecipes = [surefootTalismanIIIRecipe];
