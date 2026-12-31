import { CraftingItem } from '../../../types';

import icon from '../../../assets/item/material/fleshweavingSprout.png';

export const fleshweavingSprout: CraftingItem = {
  kind: 'material',
  name: 'Flesh-Weaving Sprout',
  description:
    'A translucent, tendril-like sprout that seems to pulse with an almost sentient regenerative energy. When refined with precision, its essence can weave torn flesh back together, mending wounds so completely that even the most grievous injuries become nothing more than a fading memory.',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'pillarCreation',
};
