import { RecipeItem } from '../../../../types/item';
import { distillationVialIII } from '../../material/distillationVial';
import { jiankangDistillation, jiankangFlower } from '../../material/jiankang';

import icon from '../../../../assets/item/recipe/materialRecipe.png';

export const jiankangDistillationRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...jiankangDistillation, stacks: 3 },
  perfectItem: { ...jiankangDistillation, stacks: 6 },
  ingredients: [
    {
      item: jiankangFlower,
      quantity: 3,
    },
    {
      item: distillationVialIII,
      quantity: 1,
    },
  ],
  name: 'Jiankang Distillation Recipe',
  description: 'A recipe for distilling a Jiankang flower.',
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'qiCondensation',
  realmProgress: 'Early',
  difficulty: 'medium',
};
