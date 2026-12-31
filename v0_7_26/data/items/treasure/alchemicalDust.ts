import { CraftingItem } from '../../../types/item';

import icon from '../../../assets/item/treasure/alchemicalDust.png';

export const alchemicalDust: CraftingItem = {
  kind: 'material',
  name: 'Alchemical Dust',
  description:
    'Dust formed by the condensation of Qi energy. It can be used to empower equipment, though its most common use is as a component in the most expensive paints.',
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'qiCondensation',
};
