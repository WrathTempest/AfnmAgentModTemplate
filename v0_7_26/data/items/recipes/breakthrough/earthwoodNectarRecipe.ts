import { RecipeItem } from '../../../../types';
import { eyesInfusion } from '../../breakthrough/bodyForging';
import { longTrialAsh } from '../../treasure/longTrialResults';
import recipeIcon from '../../../../assets/item/recipe/breakthroughRecipe.png';
import { remembranceOfBlossomI } from '../../material/remembrance';
import { flaringYangBud } from '../../material/flaringYangBud';
import { coldIron } from '../../material/iron';

export const earthwoodNectarRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: longTrialAsh,
  perfectItem: eyesInfusion,
  realmProgress: 'Late',
  difficulty: 'veryhard',
  displayPerfect: true,
  ingredients: [
    {
      item: flaringYangBud,
      quantity: 5,
    },
    {
      item: coldIron,
      quantity: 3,
    },
    {
      item: remembranceOfBlossomI,
      quantity: 1,
    },
  ],
  name: `${eyesInfusion.name} Recipe`,
  description: `A recipe for ${eyesInfusion.name} suitable for a Body Forging cultivator.`,
  icon: recipeIcon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'bodyForging',
};
