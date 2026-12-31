import icon from '../../../../assets/item/recipe/pillRecipe.png';
import { RecipeItem } from '../../../../types/item';
import { coreDemonPill } from '../../breakthrough/coreDemonPill';
import { dreamtideGrass } from '../../material/dreamtideGrass';
import { moonlightPetal } from '../../material/moonlightPetal';
import { moonmeldDistillation } from '../../material/moonmeldDistillation';

export const coreDemonPillRecipe: RecipeItem = {
  kind: 'recipe',
  name: 'Core Demon Pill Recipe',
  description: 'The recipe for a Core Demon Pill.',
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'coreFormation',
  baseItem: { ...coreDemonPill, stacks: 3 },
  perfectItem: { ...coreDemonPill, stacks: 6 },
  ingredients: [
    {
      item: dreamtideGrass,
      quantity: 6,
    },
    {
      item: moonmeldDistillation,
      quantity: 1,
    },
    {
      item: moonlightPetal,
      quantity: 2,
    },
  ],
  realmProgress: 'Middle',
  difficulty: 'hard',
};
