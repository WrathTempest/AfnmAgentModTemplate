import { RecipeItem } from '../../../../types';
import icon from '../../../../assets/item/recipe/pillRecipe.png';
import { cinderveilMoss, ninefoldPhoenixBloom } from '../../material/taiKongHerbs';
import { longTrialAsh } from '../../treasure/longTrialResults';
import { furyDistillation } from '../../material/distillations';
import { powerPill } from '../../pills/consumablePills/powerPill';
import { divineFuryLotus } from '../../material/divineFuryLotus';

export const empoweringPillRecipe: RecipeItem = {
  kind: 'recipe',
  name: `${powerPill.name} Recipe`,
  description: `The recipe for an ${powerPill.name} suitable for a Pillar Creation cultivator.`,
  icon: icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'pillarCreation',
  baseItem: { ...longTrialAsh, stacks: 1 },
  perfectItem: { ...longTrialAsh, stacks: 1 },
  sublimeItem: { ...powerPill, stacks: 1 },
  displaySublime: true,
  ingredients: [
    {
      item: cinderveilMoss,
      quantity: 4,
    },
    {
      item: ninefoldPhoenixBloom,
      quantity: 3,
    },
    {
      item: divineFuryLotus,
      quantity: 2,
    },
    {
      item: furyDistillation,
      quantity: 5,
    },
  ],
  realmProgress: 'Late',
  difficulty: 'extreme',
};
