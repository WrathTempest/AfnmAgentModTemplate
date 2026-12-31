import { CraftingItem } from '../../../types/item';

import icon from '../../../assets/item/material/dualityShard.png';

export const dualityShard: CraftingItem = {
  kind: 'material',
  name: 'Duality Shard',
  description:
    'A mesmerizing fragment that constantly shifts between light and darkness, harvested from the Eclipse Lord. Cultivators who master its use can achieve perfect balance in their techniques, but the slightest misstep risks plunging them into chaos.',
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'coreFormation',
  valueTier: 5,
};
