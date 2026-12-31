import { RecipeItem } from '../../../../types/item';

import icon from '../../../../assets/item/recipe/pillRecipe.png';
import {
  poolRegenPillMap,
  poolRegenPillPlusMap,
  poolRegenPillSMap,
} from '../../pills/craftingPills/poolRegenPill';
import { eonGlass } from '../../material/eonGlass';
import { cosmicDroplet } from '../../material/cosmicDroplet';
import { firmamentSeed } from '../../material/firmamentSeed';
import { condensedQiElixirMap } from '../../elixir/condensedQiElixir';

export const poolRegenPillRecipeV: RecipeItem = {
  kind: 'recipe',
  name: `${poolRegenPillMap.pillarCreation.name} Recipe`,
  description: `The recipe for a ${poolRegenPillMap.pillarCreation.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'pillarCreation',
  baseItem: { ...poolRegenPillMap.pillarCreation, stacks: 3 },
  perfectItem: { ...poolRegenPillPlusMap.pillarCreation, stacks: 3 },
  sublimeItem: { ...poolRegenPillSMap.pillarCreation, stacks: 3 },
  ingredients: [
    {
      item: eonGlass,
      quantity: 1,
    },
    {
      item: cosmicDroplet,
      quantity: 3,
    },
  ],
  realmProgress: 'Late',
  difficulty: 'hard',
};

export const poolRegenPillRecipeVI: RecipeItem = {
  kind: 'recipe',
  name: `${poolRegenPillMap.lifeFlourishing.name} Recipe`,
  description: `The recipe for a ${poolRegenPillMap.lifeFlourishing.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'lifeFlourishing',
  baseItem: { ...poolRegenPillMap.lifeFlourishing, stacks: 3 },
  perfectItem: { ...poolRegenPillPlusMap.lifeFlourishing, stacks: 3 },
  sublimeItem: { ...poolRegenPillSMap.lifeFlourishing, stacks: 3 },
  ingredients: [
    {
      item: firmamentSeed,
      quantity: 1,
    },
    {
      item: condensedQiElixirMap.lifeFlourishing,
      quantity: 3,
    },
  ],
  realmProgress: 'Late',
  difficulty: 'hard',
};

export const poolRegenPillRecipes = [poolRegenPillRecipeV, poolRegenPillRecipeVI];
