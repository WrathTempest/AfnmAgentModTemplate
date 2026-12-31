import { RecipeItem } from '../../../../types/item';
import { distillationVialV } from '../../material/distillationVial';

import icon from '../../../../assets/item/recipe/materialRecipe.png';
import { furyDistillation } from '../../material/distillations';
import { infusedSpiritGrass } from '../../material/spiritGrass';
import { divineFuryLotus } from '../../material/divineFuryLotus';

export const furyDistillationRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...furyDistillation, stacks: 3 },
  perfectItem: { ...furyDistillation, stacks: 6 },
  ingredients: [
    {
      item: infusedSpiritGrass,
      quantity: 3,
    },
    {
      item: divineFuryLotus,
      quantity: 3,
    },
    {
      item: distillationVialV,
      quantity: 1,
    },
  ],
  name: furyDistillation.name + ' Recipe',
  description: 'A recipe for a ' + furyDistillation.name + '.',
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'pillarCreation',
  realmProgress: 'Early',
  difficulty: 'medium',
};
