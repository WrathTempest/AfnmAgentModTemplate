import { Blessing } from '../../../types/mysticalRegion';

import icon from '../../../assets/blessing/restoration.png';

export const restorationBlessing: Blessing = {
  buff: {
    name: 'Restoration',
    icon: icon,
    canStack: true,
    stats: undefined,
    tooltip: 'After <num>4</num> rounds, remove to heal back to full health.',
    onRoundEffects: [
      {
        kind: 'add',
        amount: {
          value: 1,
          stat: undefined,
        },
      },
      {
        kind: 'heal',
        condition: {
          kind: 'buff',
          buff: 'self',
          count: 4,
          mode: 'more',
        },
        amount: {
          value: 1,
          stat: 'maxhp',
        },
      },
      {
        kind: 'negate',
        condition: {
          kind: 'buff',
          buff: 'self',
          count: 4,
          mode: 'more',
        },
      },
    ],
    stacks: 1,
  },
  stacks: 1,
  rarity: 'mundane',
  restriction: 'enemy',
};
