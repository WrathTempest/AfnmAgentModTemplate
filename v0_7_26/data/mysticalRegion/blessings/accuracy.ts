import { Blessing } from '../../../types/mysticalRegion';

import icon from '../../../assets/blessing/accuracy.png';

export const accuracyBlessing: Blessing = {
  buff: {
    name: 'Accuracy',
    icon: icon,
    canStack: false,
    stats: {
      critchance: {
        value: 10,
        stat: undefined,
      },
    },
    stacks: 1,
  },
  stacks: 1,
  rarity: 'mundane',
};
