import { CraftingItem } from '../../../types/item';

import icon from '../../../assets/item/material/qiteraFiber.png';

export const qiteraFiber: CraftingItem = {
  kind: 'material',
  name: 'Qitera Fiber',
  description:
    'The pulsing natural qi flowing through the Qitera leaf gives it a deceptive strength and a brilliant appearance. Once processed into fibers, fabrics can be woven that inherit much of this power, giving rise to garbs that are greatly sought after.',
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'qiCondensation',
};
