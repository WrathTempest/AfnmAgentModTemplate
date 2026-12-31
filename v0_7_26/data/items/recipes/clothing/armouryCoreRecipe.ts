import { RecipeItem } from '../../../../types/item';

import icon from '../../../../assets/item/recipe/clothingRecipe.png';
import { armouryCoreIII, armouryCorePlusIII } from '../../clothing/armouryCore';
import { armourBlankMap } from '../../material/armourBlank';
import { spiritCoreMap } from '../../material/spiritCore';
import { discardedRemnant } from '../../material/discardedRemnant';

export const armouryCoreIIIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: {
    ...armouryCoreIII,
    stacks: 1,
  },
  perfectItem: {
    ...armouryCorePlusIII,
    stacks: 1,
  },
  ingredients: [
    { item: armourBlankMap.qiCondensation, quantity: 1 },
    { item: spiritCoreMap.qiCondensation, quantity: 3 },
    { item: discardedRemnant, quantity: 10 },
  ],
  name: `${armouryCoreIII.name} Recipe`,
  description: `A recipe for an ${armouryCoreIII.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'qiCondensation',
  realmProgress: 'Late',
  difficulty: 'hard',
};

export const armouryCoreRecipes = [armouryCoreIIIRecipe];
