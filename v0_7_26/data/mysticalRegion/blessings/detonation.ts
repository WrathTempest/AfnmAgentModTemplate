import { Blessing } from '../../../types/mysticalRegion';

import icon from '../../../assets/blessing/detonation.png';

export const detonationBlessing: Blessing = {
  buff: {
    name: 'Detonation',
    icon: icon,
    canStack: true,
    stats: undefined,
    tooltip: 'After <num>4</num> rounds, explode, dealing {damage.amount} damage to your enemy.',
    onRoundEffects: [
      {
        kind: 'add',
        amount: {
          value: 1,
          stat: undefined,
        },
      },
      {
        kind: 'damage',
        condition: {
          kind: 'buff',
          buff: 'self',
          count: 5,
          mode: 'more',
        },
        amount: {
          value: 0.6,
          stat: 'maxhp',
        },
      },
      {
        kind: 'negate',
        condition: {
          kind: 'buff',
          buff: 'self',
          count: 5,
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
