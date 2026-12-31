import { RecipeItem } from '../../../../types/item';
import { distillationVialV } from '../../material/distillationVial';

import icon from '../../../../assets/item/recipe/materialRecipe.png';
import { fleshweavingDistillation } from '../../material/distillations';
import { fleshweavingSprout } from '../../material/fleshweavingSprout';
import { infusedSpiritGrass } from '../../material/spiritGrass';

export const fleshweavingDistillationRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...fleshweavingDistillation, stacks: 3 },
  perfectItem: { ...fleshweavingDistillation, stacks: 6 },
  ingredients: [
    {
      item: infusedSpiritGrass,
      quantity: 3,
    },
    {
      item: fleshweavingSprout,
      quantity: 3,
    },
    {
      item: distillationVialV,
      quantity: 1,
    },
  ],
  name: fleshweavingDistillation.name + ' Recipe',
  description: 'A recipe for a ' + fleshweavingDistillation.name + '.',
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'pillarCreation',
  realmProgress: 'Early',
  difficulty: 'medium',
};
