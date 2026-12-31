import { RecipeItem } from '../../../../types/item';

import icon from '../../../../assets/item/recipe/materialRecipe.png';
import { infusedSpiritGrass } from '../../material/spiritGrass';
import { hardBone, marbledBone } from '../../material/bone';

export const marbledBoneRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...marbledBone, stacks: 3 },
  perfectItem: { ...marbledBone, stacks: 6 },
  ingredients: [
    {
      item: hardBone,
      quantity: 6,
    },
    {
      item: infusedSpiritGrass,
      quantity: 1,
    },
  ],
  name: `${marbledBone.name} Recipe`,
  description: `A recipe for ${marbledBone.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'pillarCreation',
  realmProgress: 'Early',
  difficulty: 'medium',
};
