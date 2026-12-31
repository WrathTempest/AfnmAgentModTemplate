import { CraftingItem } from '../../../types/item';

import icon from '../../../assets/item/material/shadowedViridium.png';

export const shadowedViridium: CraftingItem = {
  kind: 'material',
  name: 'Shadowed Viridium',
  description:
    'Formed deep within the Yinying mine, saturated by the qi-soaked and corrupting shadows that swirl in that place. Even the slightest touch of this metal corrupts the toucher down to their very soul, making weapons and armour made from it a lethal double-edged sword.',
  icon: icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'pillarCreation',
};
