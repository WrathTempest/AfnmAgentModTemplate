import { RecipeItem } from '../../../../types/item';

import icon from '../../../../assets/item/recipe/pillRecipe.png';
import { flaringYangBud } from '../../material/flaringYangBud';
import { boilingBreathPill } from '../../treasure/boilingBreathPill';
import { lesserSpiritGrass } from '../../material/spiritGrass';

export const boilingBreathPillRecipe: RecipeItem = {
  kind: 'recipe',
  name: 'Boiling Breath Pill Recipe',
  description: 'The recipe for a Boiling Breath Pill.',
  icon: icon,
  stacks: 1,
  valueTier: 0,
  rarity: 'mundane',
  realm: 'meridianOpening',
  baseItem: { ...boilingBreathPill, stacks: 1 },
  perfectItem: { ...boilingBreathPill, stacks: 3 },
  ingredients: [
    {
      item: lesserSpiritGrass,
      quantity: 5,
    },
    {
      item: flaringYangBud,
      quantity: 3,
    },
  ],
  realmProgress: 'Early',
  difficulty: 'medium',
};
