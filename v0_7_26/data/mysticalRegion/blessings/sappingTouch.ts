import { Blessing } from '../../../types/mysticalRegion';

import icon from '../../../assets/blessing/sappingTouch.png';

export const sappingTouchBlessing: Blessing = {
  buff: {
    name: 'Sapping Touch',
    icon: icon,
    canStack: false,
    stats: undefined,
    onRoundEffects: [
      {
        kind: 'buffTarget',
        buff: {
          name: 'Sapped',
          icon: icon,
          canStack: true,
          stats: {
            weakness: {
              value: 3,
              stat: undefined,
              scaling: 'stacks',
              max: {
                value: 90,
                stat: undefined,
              },
            },
          },
          stacks: 1,
        },
        amount: {
          value: 1,
          stat: undefined,
        },
      },
    ],
    stacks: 1,
  },
  stacks: 1,
  rarity: 'mundane',
  restriction: 'enemy',
};
