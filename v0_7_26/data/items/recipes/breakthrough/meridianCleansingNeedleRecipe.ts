import { RecipeItem } from '../../../../types/item';
import recipeIcon from '../../../../assets/item/recipe/breakthroughRecipe.png';
import { resonatingSilver } from '../../material/resonatingSilver';
import { meridianGoldshard } from '../../material/meridianGoldshard';
import { meridianCleansingNeedle } from '../../breakthrough/meridianOpening';

export const meridianCleansingNeedleRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: {
    ...meridianCleansingNeedle,
    stacks: 3,
  },
  perfectItem: {
    ...meridianCleansingNeedle,
    stacks: 6,
  },
  ingredients: [
    {
      item: resonatingSilver,
      quantity: 3,
    },
    {
      item: meridianGoldshard,
      quantity: 1,
    },
  ],
  name: 'Meridian Cleansing Needle Recipe',
  description: 'The recipe for a Meridian Cleansing Needle.',
  icon: recipeIcon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'meridianOpening',
  realmProgress: 'Late',
  difficulty: 'medium',
  valueTier: 0,
};
