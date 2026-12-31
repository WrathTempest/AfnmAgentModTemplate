import { TreasureItem } from '../../../types/item';

import icon from '../../../assets/item/treasure/xuanBainWing.png';

export const xuanBianWing: TreasureItem = {
  kind: 'treasure',
  name: 'Xuan Bian Wing',
  description:
    'The wing of a Xuan Bian. The leathery skin that makes up its surface is both hardy and supple, and when properly treated makes some of the highest value clothing available for purchase.',
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'meridianOpening',
  valueTier: 2,
};
