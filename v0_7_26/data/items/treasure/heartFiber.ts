import { TreasureItem } from '../../../types/item';

import icon from '../../../assets/item/treasure/heartFiber.png';

export const heartFiber: TreasureItem = {
  kind: 'treasure',
  name: 'Heart Fiber',
  description:
    'The fiber that acts as the qi heart of an Animated Stitch. Its creation and utilisation is a closely guarded secret of the Needle Fairy, and she rewards those who return these valuable items to her handsomely.',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'meridianOpening',
  valueTier: 0.05,
  isCollectible: true,
};
