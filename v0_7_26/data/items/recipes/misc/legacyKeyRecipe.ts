import { RecipeItem } from '../../../../types/item';
import { deepCopper } from '../../material/copper';
import { failedLegacyKey } from '../../treasure/failedLegacyKey';
import { legacyKey } from '../../trophies/legacyKey';

import icon from '../../../../assets/item/recipe/pillRecipe.png';

export const legacyKeyRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: failedLegacyKey,
  perfectItem: legacyKey,
  ingredients: [
    {
      item: deepCopper,
      quantity: 1,
    },
  ],
  name: 'True Legacy Key Recipe',
  description: "A recipe for a key to open the legacy deep within Forgelord's workshop.",
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'meridianOpening',
  realmProgress: 'Late',
  difficulty: 'veryhard+',
  hideFromCompendium: true,
};
