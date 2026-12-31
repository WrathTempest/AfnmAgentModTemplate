import { Blessing } from '../../../types/mysticalRegion';

import icon from '../../../assets/blessing/disruptingTouch.png';

export const disruptingTouchBlessing: Blessing = {
  buff: {
    name: 'Disrupting Touch',
    icon: icon,
    canStack: false,
    stats: undefined,
    onRoundEffects: [
      {
        kind: 'buffTarget',
        buff: {
          name: 'Disrupted',
          icon: icon,
          canStack: true,
          stats: {
            barrierMitigation: {
              value: -1,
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
