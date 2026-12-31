import { CraftingItem } from '../../../types/item';

import icon from '../../../assets/item/material/stormOrb.png';

export const stormOrb: CraftingItem = {
  kind: 'material',
  name: 'Storm Orb',
  description:
    'It is unknown how a Yingshen Windcaller produces one of these esoteric orbs, but power of such an item is indisputable. With careful handling, its wind-controlling powers can be harnessed to bring a cloud practitioners techniques to new and deadly heights.',
  icon: icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'qiCondensation',
};
