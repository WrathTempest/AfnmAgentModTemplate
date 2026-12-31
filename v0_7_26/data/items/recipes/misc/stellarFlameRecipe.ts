import { RecipeItem } from '../../../../types';
import { stellarFlame } from '../../flames/stellarFlame';
import { alchemicalDust } from '../../treasure/alchemicalDust';

export const stellarFlameRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: alchemicalDust,
  perfectItem: alchemicalDust,
  sublimeItem: stellarFlame,
  realmProgress: 'Late',
  difficulty: 'hard',
  ingredients: [
    {
      item: stellarFlame,
      quantity: 1,
    },
  ],
  name: 'Stellar Flame Recipe',
  description: '',
  icon: 'unused',
  stacks: 1,
  rarity: 'mundane',
  realm: 'pillarCreation',
  hideFromCompendium: true,
  displayPerfect: true,
  harmonyTypeOverride: 'resonance',
};
