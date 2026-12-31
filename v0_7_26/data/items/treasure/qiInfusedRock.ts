import { TreasureItem } from '../../../types/item';

import icon from '../../../assets/item/treasure/qiInfusedRock.png';

export const qiInfusedRock: TreasureItem = {
  kind: 'treasure',
  name: 'Qi-Infused Rock',
  description:
    'A chunk of natural rock, saturated with qi to the point that the internal structure has become something... more. Used in one of the myriad techniques for producing spirit stones by those crafters permitted to perform such acts.',
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'qiCondensation',
};
