import { TreasureItem } from '../../../types/item';

import icon from '../../../assets/item/treasure/ancestralRemains.png';

export const ancestralRemains: TreasureItem = {
  kind: 'treasure',
  name: 'Ancestral Remains',
  description:
    'The remains the equipment of a long-deceased ancestor. Though the item is no longer useable, savvy craftspeople can metal the remains down and reforge them anew.',
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'bodyForging',
};
