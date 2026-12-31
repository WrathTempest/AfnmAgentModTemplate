import { Blessing } from '../../../types/mysticalRegion';

import icon from '../../../assets/blessing/perfectMight.png';

export const perfectMightBlessing: Blessing = {
  buff: {
    name: 'Perfect Might',
    icon: icon,
    canStack: false,
    condition: {
      kind: 'hp',
      percentage: 75,
      mode: 'more',
    },
    stats: {
      power: {
        value: 0.5,
        stat: 'power',
      },
    },
    stacks: 1,
  },
  stacks: 1,
  rarity: 'mundane',
};
