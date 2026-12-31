import { Blessing } from '../../../types/mysticalRegion';

import icon from '../../../assets/blessing/violence.png';

export const violentSurgeBlessing: Blessing = {
  buff: {
    name: 'Violent Surge',
    icon: icon,
    canStack: true,
    stats: {
      power: {
        value: 0.5,
        stat: 'power',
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
