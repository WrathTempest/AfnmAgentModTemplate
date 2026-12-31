import { RecipeItem } from '../../../../types';
import icon from '../../../../assets/item/recipe/pillRecipe.png';
import { ashenSunroot, ninefoldPhoenixBloom } from '../../material/taiKongHerbs';
import { maxHPPill } from '../../pills/consumablePills/maxHPPill';
import { longTrialAsh } from '../../treasure/longTrialResults';
import { fleshweavingDistillation } from '../../material/distillations';
import { bloomingBrilliance } from '../../material/bloomingBrilliance';

export const densityPillRecipe: RecipeItem = {
  kind: 'recipe',
  name: `${maxHPPill.name} Recipe`,
  description: `The recipe for a ${maxHPPill.name} suitable for a Pillar Creation cultivator.`,
  icon: icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'pillarCreation',
  baseItem: { ...longTrialAsh, stacks: 1 },
  perfectItem: { ...longTrialAsh, stacks: 1 },
  sublimeItem: { ...maxHPPill, stacks: 1 },
  displaySublime: true,
  ingredients: [
    {
      item: ninefoldPhoenixBloom,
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
      item: fleshweavingDistillation,
      quantity: 5,
    },
  ],
  realmProgress: 'Late',
  difficulty: 'extreme',
};
