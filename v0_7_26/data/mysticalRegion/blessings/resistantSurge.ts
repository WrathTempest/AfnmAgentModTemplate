import { Blessing } from '../../../types/mysticalRegion';

import icon from '../../../assets/blessing/resistantSurge.png';

export const resistantSurgeBlessing: Blessing = {
  buff: {
    name: 'Resistant Surge',
    icon: icon,
    canStack: true,
    stats: {
      protection: {
        value: 90,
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
