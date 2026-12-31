import { Blessing } from '../../../types/mysticalRegion';

import icon from '../../../assets/blessing/brutalSurge.png';

export const brutalSurgeBlessing: Blessing = {
  buff: {
    name: 'Brutal Surge',
    icon: icon,
    canStack: true,
    stats: {
      critchance: {
        value: 10,
        stat: undefined,
      },
      critmultiplier: {
        value: 75,
        stat: undefined,
      },
    },
    onRoundEffects: [
      {
        kind: 'add',
        amount: {
          value: -1,
          stat: undefined,
        },
      },
    ],
    stacks: 4,
  },
  stacks: 4,
  rarity: 'mundane',
};
