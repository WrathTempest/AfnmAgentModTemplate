import { RecipeItem } from '../../../../types/item';

import icon from '../../../../assets/item/recipe/materialRecipe.png';
import { orichalcumIngot } from '../../material/orichalcumIngot';
import { orichalcumShard } from '../../material/orichalcumShard';
import { compressedZongshiIngot } from '../../material/zongshiIngot';

export const orichalcumIngotRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...orichalcumIngot, stacks: 2 },
  perfectItem: { ...orichalcumIngot, stacks: 4 },
  ingredients: [
    {
      item: orichalcumShard,
      quantity: 3,
    },
    {
      item: compressedZongshiIngot,
      quantity: 3,
    },
  ],
  name: `${orichalcumIngot.name} Recipe`,
  description: `A recipe for ${orichalcumIngot.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'pillarCreation',
  realmProgress: 'Early',
  difficulty: 'hard',
};
