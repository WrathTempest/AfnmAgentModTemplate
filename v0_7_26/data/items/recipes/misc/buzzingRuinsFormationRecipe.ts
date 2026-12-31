import { RecipeItem } from '../../../../types/item';
import {
  buzzingRuinsFormation,
  perfectBuzzingRuinsFormation,
} from '../../treasure/buzzingRuinsFormation';

import icon from '../../../../assets/item/recipe/materialRecipe.png';

export const buzzingRuinsFormationRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: buzzingRuinsFormation,
  perfectItem: perfectBuzzingRuinsFormation,
  ingredients: [
    {
      item: buzzingRuinsFormation,
      quantity: 1,
    },
  ],
  name: 'Buzzing Ruins Formation Recipe',
  description: '',
  icon,
  stacks: 0,
  rarity: 'mundane',
  realm: 'coreFormation',
  realmProgress: 'Late',
  difficulty: 'veryhard',
};
