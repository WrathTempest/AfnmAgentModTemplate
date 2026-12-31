import { CraftingItem } from '../../../types/item';

import icon from '../../../assets/item/material/thirstingFibers.png';

export const thirstingFibers: CraftingItem = {
  kind: 'material',
  name: 'Thirsting Fibers',
  description:
    'Careful refinement of Soulvine fibers, bonded together with Nebula Fern extracts produces this fabric. Sporting unparalleled qi affinity, and a toughness matched only by the rarest of metals, it is a sought-after component of many a cultivator.',
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'coreFormation',
};
