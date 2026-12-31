import { Blessing } from '../../../types/mysticalRegion';

import icon from '../../../assets/blessing/corrosiveTouch.png';

export const corrosiveTouchBlessing: Blessing = {
  buff: {
    name: 'Corrosive Touch',
    icon: icon,
    canStack: false,
    stats: undefined,
    onRoundEffects: [
      {
        kind: 'buffTarget',
        buff: {
          name: 'Corrosion',
          icon: icon,
          canStack: true,
          stats: {
            vulnerability: {
              value: 10,
              stat: undefined,
              scaling: 'stacks',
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
};
