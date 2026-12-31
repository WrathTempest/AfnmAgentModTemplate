import { CraftingItem } from '../../../types';

import icon from '../../../assets/item/material/veinweaveFlax.png';

export const veinweaveFlax: CraftingItem = {
  kind: 'material',
  name: 'Veinweave Flax',
  description:
    'A tall-stemmed flax with fine lateral fibers running perpendicular to the main stalk in close, even rows. When the fibers are drawn apart they separate cleanly in long sheets that can be woven into unusually strong and flexible cloth.',
  icon: icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'lifeFlourishing',
};
