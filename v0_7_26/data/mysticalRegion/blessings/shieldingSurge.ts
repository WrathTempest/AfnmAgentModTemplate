import { Blessing } from '../../../types/mysticalRegion';

import icon from '../../../assets/blessing/shieldingSurge.png';

export const shieldingSurgeBlessing: Blessing = {
  buff: {
    name: 'Shielding Surge',
    icon: icon,
    canStack: true,
    stats: undefined,
    beforeTechniqueEffects: [
      {
        kind: 'barrier',
        amount: {
          value: 0.1,
          stat: 'maxbarrier',
        },
      },
    ],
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
