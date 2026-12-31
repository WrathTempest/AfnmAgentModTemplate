import { Blessing } from '../../../types/mysticalRegion';

import icon from '../../../assets/blessing/doubleEdge.png';

export const doubleEdgeBlessing: Blessing = {
  buff: {
    name: 'Double Edge',
    icon: icon,
    canStack: false,
    stats: {
      power: {
        value: 0.25,
        stat: 'power',
      },
      vulnerability: {
        value: 25,
        stat: undefined,
      },
    },
    stacks: 1,
  },
  stacks: 1,
  rarity: 'mundane',
};
