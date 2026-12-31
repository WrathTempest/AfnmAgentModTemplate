import { RecipeItem } from '../../../../types';
import { longTrialAsh } from '../../treasure/longTrialResults';
import recipeIcon from '../../../../assets/item/recipe/breakthroughRecipe.png';
import { fleshInfusion } from '../../breakthrough/bodyForging';
import { oceanNephrite } from '../../material/nephrite';
import { flaringYangBud } from '../../material/flaringYangBud';
import { reverseScale } from '../../material/tenderReverseScale';

export const resentmentPowderRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: longTrialAsh,
  perfectItem: fleshInfusion,
  realmProgress: 'Late',
  difficulty: 'veryhard',
  displayPerfect: true,
  ingredients: [
    {
      item: flaringYangBud,
      quantity: 5,
    },
    {
      item: oceanNephrite,
      quantity: 2,
    },
    {
      item: reverseScale,
      quantity: 1,
    },
  ],
  name: `${fleshInfusion.name} Recipe`,
  description: `A recipe for ${fleshInfusion.name} suitable for a Body Forging cultivator.`,
  icon: recipeIcon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'bodyForging',
};
