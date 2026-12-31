import { TreasureItem } from '../../../types/item';

import icon from '../../../assets/item/treasure/xiaobuHorn.png';

export const xiaobuHorn: TreasureItem = {
  kind: 'treasure',
  name: 'Xiaobu Horn',
  description:
    'The horn of a Xiaobu. The intricate patterns that naturally forms along its length are much sought-after by artisans, who use it to inlay flasks and vases.',
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'bodyForging',
};
