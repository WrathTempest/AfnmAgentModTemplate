import { RecipeItem } from '../../../../types/item';
import { flowTalismanI, flowTalismanPlusI } from '../../talisman/flowTalisman';

import icon from '../../../../assets/item/recipe/talismanRecipe.png';
import { remembranceOfFistI } from '../../material/remembrance';
import { talismanBlankMap } from '../../material/talismanBlank';

export const flowTalismanIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: flowTalismanI,
  perfectItem: flowTalismanPlusI,
  ingredients: [
    { item: remembranceOfFistI, quantity: 1 },
    { item: talismanBlankMap.bodyForging, quantity: 1 },
  ],
  name: 'Flow Talisman Recipe',
  description: 'A recipe for a Flow Talisman.',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'bodyForging',
  realmProgress: 'Late',
  difficulty: 'medium',
};

export const flowTalismanRecipes = [flowTalismanIRecipe];
