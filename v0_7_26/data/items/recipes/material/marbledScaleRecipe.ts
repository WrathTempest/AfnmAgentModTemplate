import { RecipeItem } from '../../../../types/item';

import icon from '../../../../assets/item/recipe/materialRecipe.png';
import { infusedSpiritGrass } from '../../material/spiritGrass';
import { hardScale, marbledScale } from '../../material/scale';

export const marbledScaleRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...marbledScale, stacks: 3 },
  perfectItem: { ...marbledScale, stacks: 6 },
  ingredients: [
    {
      item: hardScale,
      quantity: 6,
    },
    {
      item: infusedSpiritGrass,
      quantity: 1,
    },
  ],
  name: `${marbledScale.name} Recipe`,
  description: `A recipe for ${marbledScale.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'pillarCreation',
  realmProgress: 'Early',
  difficulty: 'medium',
};
