import { CraftingItem } from '../../../types';

import icon from '../../../assets/item/material/nightmantleFiber.png';

export const nightmantleFiber: CraftingItem = {
  kind: 'material',
  name: 'Nightmantle Fiber',
  description:
    'A low, spreading plant that produces dense clusters of stiff dark fibers at the root collar. Almost impossible to cut or compress, these fibers are highly sought after by skilled craftspeople for their use in defense armament, though those about to process such fibers are rare indeed.',
  icon: icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'lifeFlourishing',
};
