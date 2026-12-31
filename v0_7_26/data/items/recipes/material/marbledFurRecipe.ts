import { RecipeItem } from '../../../../types/item';

import icon from '../../../../assets/item/recipe/materialRecipe.png';
import { infusedSpiritGrass } from '../../material/spiritGrass';
import { marbledFur, thickFur } from '../../material/fur';

export const marbledFurRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...marbledFur, stacks: 3 },
  perfectItem: { ...marbledFur, stacks: 6 },
  ingredients: [
    {
      item: thickFur,
      quantity: 6,
    },
    {
      item: infusedSpiritGrass,
      quantity: 1,
    },
  ],
  name: `${marbledFur.name} Recipe`,
  description: `A recipe for ${marbledFur.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'pillarCreation',
  realmProgress: 'Early',
  difficulty: 'medium',
};
