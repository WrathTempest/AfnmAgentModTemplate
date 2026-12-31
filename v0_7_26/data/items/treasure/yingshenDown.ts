import { TreasureItem } from '../../../types/item';

import icon from '../../../assets/item/treasure/yingshenDown.png';

export const yingshenDown: TreasureItem = {
  kind: 'treasure',
  name: 'Yingshen Down',
  description:
    'The soft down of a Yingshen Windcaller. Its touch feels like nothing more than a light, soothing breeze. Great quantities of it are demanded for the production of pillows and quilts, for those with the extreme funds required to purchase such a luxurious item.',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'qiCondensation',
  valueTier: 3,
};
