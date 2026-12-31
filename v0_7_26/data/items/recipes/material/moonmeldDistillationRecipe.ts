import { RecipeItem } from '../../../../types/item';
import { distillationVialIV } from '../../material/distillationVial';
import { etherealHerb } from '../../material/etherealHerb';
import { moonlightPetal } from '../../material/moonlightPetal';
import { moonmeldDistillation } from '../../material/moonmeldDistillation';

import icon from '../../../../assets/item/recipe/materialRecipe.png';

export const moonmeldDistillationRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: {
    ...moonmeldDistillation,
    stacks: 3,
  },
  perfectItem: {
    ...moonmeldDistillation,
    stacks: 5,
  },
  ingredients: [
    {
      item: etherealHerb,
      quantity: 4,
    },
    {
      item: moonlightPetal,
      quantity: 2,
    },
    {
      item: distillationVialIV,
      quantity: 1,
    },
  ],
  name: 'Moonmeld Distillation Recipe',
  description: 'A recipe for a Moonmeld Distillation.',
  icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'coreFormation',
  realmProgress: 'Middle',
  difficulty: 'medium',
};
