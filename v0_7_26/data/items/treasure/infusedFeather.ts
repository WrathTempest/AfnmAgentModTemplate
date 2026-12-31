import { TreasureItem } from '../../../types/item';

import icon from '../../../assets/item/treasure/infusedFeather.png';

export const infusedFeather: TreasureItem = {
  kind: 'treasure',
  name: 'Infused Feather',
  description:
    'A feather from one of the many species of Kite that make their home on the Jingdi Rise. The qi of their surroundings infuses its base structure, giving it a strength and a shine that is almost unparalleled.',
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'qiCondensation',
  valueTier: 1.5,
};
