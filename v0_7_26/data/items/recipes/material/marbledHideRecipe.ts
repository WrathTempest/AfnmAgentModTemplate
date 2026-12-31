import { RecipeItem } from '../../../../types/item';

import icon from '../../../../assets/item/recipe/materialRecipe.png';
import { marbledHide, thickHide } from '../../material/hide';
import { infusedSpiritGrass } from '../../material/spiritGrass';

export const marbledHideRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...marbledHide, stacks: 3 },
  perfectItem: { ...marbledHide, stacks: 6 },
  ingredients: [
    {
      item: thickHide,
      quantity: 6,
    },
    {
      item: infusedSpiritGrass,
      quantity: 1,
    },
  ],
  name: `${marbledHide.name} Recipe`,
  description: `A recipe for ${marbledHide.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'pillarCreation',
  realmProgress: 'Early',
  difficulty: 'medium',
};
