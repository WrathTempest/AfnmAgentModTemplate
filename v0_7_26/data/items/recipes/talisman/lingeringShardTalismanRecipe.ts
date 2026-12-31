import { RecipeItem } from '../../../../types';
import { discardedRemnant } from '../../material/discardedRemnant';
import { talismanBlankMap } from '../../material/talismanBlank';
import {
  lingeringShardTalismanIII,
  lingeringShardTalismanPlusIII,
  metalShardTalismanIII,
} from '../../talisman/metalShardTalisman';
import icon from '../../../../assets/item/recipe/talismanRecipe.png';

export const lingeringShardTalismanIIIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: lingeringShardTalismanIII,
  perfectItem: lingeringShardTalismanPlusIII,
  realmProgress: 'Middle',
  difficulty: 'hard',
  ingredients: [
    {
      item: metalShardTalismanIII,
      quantity: 1,
    },
    {
      item: talismanBlankMap.qiCondensation,
      quantity: 1,
    },
    {
      item: discardedRemnant,
      quantity: 1,
    },
  ],
  name: 'Lingering Shard Talisman (III) Recipe',
  description:
    'A recipe for a Lingering Shard Talisman (III), suitable for a Qi Condensation cultivator.',
  icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'qiCondensation',
};

export const lingeringShardTalismanRecipes = [lingeringShardTalismanIIIRecipe];
