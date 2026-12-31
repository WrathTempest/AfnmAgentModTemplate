import { TreasureItem } from '../../../types/item';

import icon from '../../../assets/item/treasure/niaosterFeather.png';

export const niaosterFeather: TreasureItem = {
  kind: 'treasure',
  name: 'Niaoster Feather',
  description:
    'The feather of a Niaoster. When stripped and cleaned, these feathers are often used to stuff expensive pillows, due to their luxurious softness.',
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'bodyForging',
};
