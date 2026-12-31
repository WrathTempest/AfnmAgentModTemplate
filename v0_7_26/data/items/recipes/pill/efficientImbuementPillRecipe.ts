import { RecipeItem } from '../../../../types';
import icon from '../../../../assets/item/recipe/pillRecipe.png';
import { ashenSunroot, ninefoldPhoenixBloom } from '../../material/taiKongHerbs';
import { longTrialAsh } from '../../treasure/longTrialResults';
import { furyDistillation } from '../../material/distillations';
import { artefactPowerPill } from '../../pills/consumablePills/artefactPowerPill';
import { divineFuryLotus } from '../../material/divineFuryLotus';

export const efficientImbuementPillRecipe: RecipeItem = {
  kind: 'recipe',
  name: `${artefactPowerPill.name} Recipe`,
  description: `The recipe for an ${artefactPowerPill.name} suitable for a Pillar Creation cultivator.`,
  icon: icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'pillarCreation',
  baseItem: { ...longTrialAsh, stacks: 1 },
  perfectItem: { ...longTrialAsh, stacks: 1 },
  sublimeItem: { ...artefactPowerPill, stacks: 1 },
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
