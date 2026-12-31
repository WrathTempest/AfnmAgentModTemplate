import { RecipeItem } from '../../../../types/item';

import icon from '../../../../assets/item/recipe/pillRecipe.png';
import { poolReagentMap } from '../../pills/craftingReagents/poolReagent';
import { infusedSpiritGrass, livingSpiritGrass } from '../../material/spiritGrass';
import { jadeiteNugget } from '../../material/jadeiteNugget';
import { firmamentSeed } from '../../material/firmamentSeed';

export const poolReagentRecipeV: RecipeItem = {
  kind: 'recipe',
  name: `${poolReagentMap.pillarCreation.name} Recipe`,
  description: `The recipe for a ${poolReagentMap.pillarCreation.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'pillarCreation',
  baseItem: { ...poolReagentMap.pillarCreation, stacks: 1 },
  perfectItem: { ...poolReagentMap.pillarCreation, stacks: 3 },
  ingredients: [
    {
      item: jadeiteNugget,
      quantity: 3,
    },
    {
      item: infusedSpiritGrass,
      quantity: 3,
    },
  ],
  realmProgress: 'Late',
  difficulty: 'medium',
};

export const poolReagentRecipeVI: RecipeItem = {
  kind: 'recipe',
  name: `${poolReagentMap.lifeFlourishing.name} Recipe`,
  description: `The recipe for a ${poolReagentMap.lifeFlourishing.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'lifeFlourishing',
  baseItem: { ...poolReagentMap.lifeFlourishing, stacks: 1 },
  perfectItem: { ...poolReagentMap.lifeFlourishing, stacks: 3 },
  ingredients: [
    {
      item: firmamentSeed,
      quantity: 3,
    },
    {
      item: livingSpiritGrass,
      quantity: 3,
    },
  ],
  realmProgress: 'Late',
  difficulty: 'medium',
};

export const poolPillRecipes = [poolReagentRecipeV, poolReagentRecipeVI];
