import { RecipeItem } from '../../../../types/item';

import icon from '../../../../assets/item/recipe/pillRecipe.png';
import { alchemicalDust } from '../../treasure/alchemicalDust';
import { alchemyCompetitionTrophy } from '../../trophies/alchemyCompetitionTrophy';
import { goldsand } from '../../material/gold';
import { sublimeAlchemyCompetitionTrophy } from '../../trophies/sublimeAlchemyCompetitionTrophy';

export const alchemyCompetitionRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: alchemicalDust,
  perfectItem: alchemyCompetitionTrophy,
  ingredients: [
    {
      item: goldsand,
      quantity: 1,
    },
  ],
  name: 'Alchemy Competition Recipe',
  description: 'The design sheet pinned out at the alchemy challenge in the Shen Henda festivals.',
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'qiCondensation',
  displayPerfect: true,
  hideFromCompendium: true,
  realmProgress: 'Late',
  difficulty: 'veryhard+',
};

export const alchemyCompetitionRecipeIV: RecipeItem = {
  kind: 'recipe',
  baseItem: alchemicalDust,
  perfectItem: alchemyCompetitionTrophy,
  sublimeItem: sublimeAlchemyCompetitionTrophy,
  ingredients: [
    {
      item: goldsand,
      quantity: 1,
    },
  ],
  name: 'Alchemy Competition Recipe (IV)',
  description: 'The design sheet pinned out at the alchemy challenge in the Shen Henda festivals.',
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'coreFormation',
  displayPerfect: true,
  hideFromCompendium: true,
  realmProgress: 'Late',
  difficulty: 'veryhard+',
};
