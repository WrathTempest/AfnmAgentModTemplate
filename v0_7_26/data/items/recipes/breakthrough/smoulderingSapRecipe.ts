import { RecipeItem } from '../../../../types';
import { longTrialAsh } from '../../treasure/longTrialResults';
import recipeIcon from '../../../../assets/item/recipe/breakthroughRecipe.png';
import { meridiansInfusion } from '../../breakthrough/bodyForging';
import { flaringYangBud } from '../../material/flaringYangBud';
import { remembranceOfFistI } from '../../material/remembrance';
import { netherJade } from '../../material/jade';

export const smoulderingSapRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: longTrialAsh,
  perfectItem: meridiansInfusion,
  realmProgress: 'Late',
  difficulty: 'veryhard',
  displayPerfect: true,
  ingredients: [
    {
      item: flaringYangBud,
      quantity: 5,
    },
    {
      item: netherJade,
      quantity: 3,
    },
    {
      item: remembranceOfFistI,
      quantity: 1,
    },
  ],
  name: `${meridiansInfusion.name} Recipe`,
  description: `A recipe for ${meridiansInfusion.name} suitable for a Body Forging cultivator.`,
  icon: recipeIcon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'bodyForging',
};
