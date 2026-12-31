import { RecipeItem } from '../../../../types/item';

import icon from '../../../../assets/item/recipe/pillRecipe.png';
import { goldsand } from '../../material/gold';
import {
  longTrialAsh,
  longTrialBasicPill,
  longTrialPill,
  worthyTrialPill,
  worthyTrialPillPlus,
} from '../../treasure/longTrialResults';

export const worthyTrialRecipeI: RecipeItem = {
  kind: 'recipe',
  baseItem: worthyTrialPill,
  perfectItem: worthyTrialPillPlus,
  ingredients: [
    {
      item: goldsand,
      quantity: 1,
    },
  ],
  name: 'Worthiness Trial Recipe',
  displayName: `Trial Recipe`,
  description: 'A recipe used to assess the skill of a disciple.',
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'bodyForging',
  displayPerfect: true,
  hideFromCompendium: true,
  realmProgress: 'Late',
  difficulty: 'hard',
};

export const worthyTrialRecipes = [worthyTrialRecipeI];

export const encounterTrialRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: longTrialBasicPill,
  perfectItem: longTrialPill,
  ingredients: [
    {
      item: goldsand,
      quantity: 1,
    },
  ],
  name: 'Trial Recipe',
  description: 'A recipe used by a traveling old man to test the skill of a contender.',
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'qiCondensation',
  displayPerfect: true,
  hideFromCompendium: true,
  realmProgress: 'Late',
  difficulty: 'veryhard',
};

export const encounterTrialRecipeIV: RecipeItem = {
  kind: 'recipe',
  baseItem: longTrialAsh,
  perfectItem: longTrialBasicPill,
  sublimeItem: longTrialPill,
  ingredients: [
    {
      item: goldsand,
      quantity: 1,
    },
  ],
  name: 'Trial Recipe (IV)',
  description: 'A recipe used by a traveling old man to test the skill of a contender.',
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'coreFormation',
  displayPerfect: true,
  hideFromCompendium: true,
  realmProgress: 'Late',
  difficulty: 'veryhard',
};

export const encounterTrialRecipeV: RecipeItem = {
  kind: 'recipe',
  baseItem: longTrialAsh,
  perfectItem: longTrialAsh,
  sublimeItem: longTrialPill,
  ingredients: [
    {
      item: goldsand,
      quantity: 1,
    },
  ],
  name: 'Trial Recipe (V)',
  description: 'A recipe used by a traveling old man to test the skill of a contender.',
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'pillarCreation',
  displayPerfect: true,
  hideFromCompendium: true,
  realmProgress: 'Late',
  difficulty: 'extreme',
};
