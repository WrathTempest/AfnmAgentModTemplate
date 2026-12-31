import { Quest } from '../../types/quest';
import { flareRecipeII } from '../items/recipes/misc/flareRecipe';
import { huaTongSpokenTo } from './questFlags';

export const theSpiritFields: Quest = {
  name: 'The Spirit Fields',
  description:
    'Apparently the caretaker of the Herb Gardens, Hua Tong, can aid you supplying your own crafting materials.',
  category: 'side',
  steps: [
    {
      kind: 'condition',
      completionCondition: huaTongSpokenTo,
      hint: 'Go to the Herb Garden and talk to Hua Tong.',
    },
  ],
  rewards: [
    {
      kind: 'item',
      item: { name: flareRecipeII.name },
      amount: 1,
    },
  ],
};
