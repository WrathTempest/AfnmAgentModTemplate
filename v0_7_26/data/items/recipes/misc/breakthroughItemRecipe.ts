import { RecipeItem } from '../../../../types';

import icon from '../../../../assets/item/recipe/breakthroughRecipe.png';
import { alchemicalDust } from '../../treasure/alchemicalDust';
import { sublimeTrueAwakeningPill, trueAwakeningPill } from '../../pills/trueAwakeningPill';
import { spiritCoreMap } from '../../material/spiritCore';
import { meridianCleansingNeedle } from '../../breakthrough/meridianOpening';
import { meridianGoldshard } from '../../material/meridianGoldshard';
import { pillarFormationCrystal, pillarFormationShard } from '../../breakthrough/pillarCreation';

export const breakthroughItemRecipeIII: RecipeItem = {
  kind: 'recipe',
  baseItem: alchemicalDust,
  perfectItem: trueAwakeningPill,
  sublimeItem: sublimeTrueAwakeningPill,
  ingredients: [
    {
      item: spiritCoreMap.qiCondensation,
      quantity: 1,
    },
  ],
  name: trueAwakeningPill.name + ' Recipe',
  description: '',
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'qiCondensation',
  realmProgress: 'Late',
  difficulty: 'veryhard',
  hideFromCompendium: true,
};

export const breakthroughItemRecipeIV: RecipeItem = {
  kind: 'recipe',
  baseItem: alchemicalDust,
  perfectItem: meridianCleansingNeedle,
  sublimeItem: meridianGoldshard,
  ingredients: [
    {
      item: spiritCoreMap.qiCondensation,
      quantity: 1,
    },
  ],
  name: meridianGoldshard.name + ' Recipe',
  description: '',
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'coreFormation',
  realmProgress: 'Late',
  difficulty: 'veryhard',
  hideFromCompendium: true,
};

export const breakthroughItemRecipeV: RecipeItem = {
  kind: 'recipe',
  baseItem: alchemicalDust,
  perfectItem: pillarFormationCrystal,
  sublimeItem: pillarFormationShard,
  ingredients: [
    {
      item: spiritCoreMap.coreFormation,
      quantity: 1,
    },
  ],
  name: pillarFormationShard.name + ' Recipe',
  description: '',
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'pillarCreation',
  realmProgress: 'Late',
  difficulty: 'veryhard',
  hideFromCompendium: true,
};

export const breakthroughItemRecipes = [
  breakthroughItemRecipeIII,
  breakthroughItemRecipeIV,
  breakthroughItemRecipeV,
];
