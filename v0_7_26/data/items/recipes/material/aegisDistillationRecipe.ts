import { RecipeItem } from '../../../../types/item';
import { distillationVialV } from '../../material/distillationVial';

import icon from '../../../../assets/item/recipe/materialRecipe.png';
import { aegisDistillation } from '../../material/distillations';
import { infusedSpiritGrass } from '../../material/spiritGrass';
import { aegisLeaf } from '../../material/aegisLeaf';

export const aegisDistillationRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...aegisDistillation, stacks: 3 },
  perfectItem: { ...aegisDistillation, stacks: 6 },
  ingredients: [
    {
      item: infusedSpiritGrass,
      quantity: 3,
    },
    {
      item: aegisLeaf,
      quantity: 3,
    },
    {
      item: distillationVialV,
      quantity: 1,
    },
  ],
  name: aegisDistillation.name + ' Recipe',
  description: 'A recipe for a ' + aegisDistillation.name + '.',
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'pillarCreation',
  realmProgress: 'Early',
  difficulty: 'medium',
};
