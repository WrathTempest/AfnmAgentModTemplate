import { RecipeItem } from '../../../../types';
import icon from '../../../../assets/item/recipe/pillRecipe.png';
import { ashenSunroot, cinderveilMoss } from '../../material/taiKongHerbs';
import { longTrialAsh } from '../../treasure/longTrialResults';
import { aegisDistillation } from '../../material/distillations';
import { maxQiPoolPill } from '../../pills/consumablePills/maxQiPoolPill';
import { bloomingBrilliance } from '../../material/bloomingBrilliance';

export const energyExpansionPillRecipe: RecipeItem = {
  kind: 'recipe',
  name: `${maxQiPoolPill.name} Recipe`,
  description: `The recipe for an ${maxQiPoolPill.name} suitable for a Pillar Creation cultivator.`,
  icon: icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'pillarCreation',
  baseItem: { ...longTrialAsh, stacks: 1 },
  perfectItem: { ...longTrialAsh, stacks: 1 },
  sublimeItem: { ...maxQiPoolPill, stacks: 1 },
  displaySublime: true,
  ingredients: [
    {
      item: cinderveilMoss,
      quantity: 4,
    },
    {
      item: ashenSunroot,
      quantity: 3,
    },
    {
      item: bloomingBrilliance,
      quantity: 2,
    },
    {
      item: aegisDistillation,
      quantity: 5,
    },
  ],
  realmProgress: 'Late',
  difficulty: 'extreme',
};
