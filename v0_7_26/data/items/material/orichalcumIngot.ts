import { CraftingItem } from '../../../types/item';

import icon from '../../../assets/item/material/orichalcumIngot.png';

export const orichalcumIngot: CraftingItem = {
  kind: 'material',
  name: 'Orichalcum Ingot',
  description:
    'An ingot of qi-reinforced metal forged by combining a number of enhanced raw materials. Immensely difficult to work with, only those with the capacity to impart a crushing amount of qi into the forging process can even hope to form equipment from its shimmering surface.',
  icon: icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'pillarCreation',
};
