import { CraftingItem } from '../../../types/item';

import icon from '../../../assets/item/material/zongshiIngot.png';

export const zongshiIngot: CraftingItem = {
  kind: 'material',
  name: 'Zongshi Ingot',
  description:
    'An ingot of metal infused with the crushing power of the Shugou Chasm. Within it qi has been condensed to such a high degree that it forms bands of crystal through the metal lattice, shimmering beneath the light of the sun and moon.',
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'coreFormation',
};

export const compressedZongshiIngot: CraftingItem = {
  kind: 'material',
  name: 'Compressed Zongshi Ingot',
  description:
    'An ingot of metal infused with the crushing power of the Shugou Chasm. Within it qi has been condensed to such a high degree that it forms bands of crystal through the metal lattice, shimmering beneath the light of the sun and moon.',
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'pillarCreation',
};

export const coreZongshiIngot: CraftingItem = {
  kind: 'material',
  name: 'Core Zongshi Ingot',
  description:
    "An ingot of metal infused with the crushing power of the Shugou Chasm. Found in regions of such dense energy, that the qi has condensed into solid bands of crystal. This crystal and been pressed into such a tight bind that nearly nothing can marr it's surface, let alone break it apart.",
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'lifeFlourishing',
};
