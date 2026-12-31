import { RecipeItem } from '../../../../types/item';

import icon from '../../../../assets/item/recipe/talismanRecipe.png';
import { remembranceOfBlossomI } from '../../material/remembrance';
import {
  fragrantBlossomPlusTalismanI,
  fragrantBlossomTalismanI,
} from '../../talisman/fragrantBlossomTalisman';
import { talismanBlankMap } from '../../material/talismanBlank';

export const fragrantBlossomTalismanIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: fragrantBlossomTalismanI,
  perfectItem: fragrantBlossomPlusTalismanI,
  ingredients: [
    { item: remembranceOfBlossomI, quantity: 1 },
    { item: talismanBlankMap.bodyForging, quantity: 1 },
  ],
  name: 'Fragrant Blossom Talisman Recipe',
  description: 'A recipe for a Fragrant Blossom Talisman.',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'bodyForging',
  realmProgress: 'Late',
  difficulty: 'medium',
};

export const fragrantBlossomTalismanRecipes = [fragrantBlossomTalismanIRecipe];
