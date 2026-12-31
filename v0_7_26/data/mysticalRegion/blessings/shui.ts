import { Blessing } from '../../../types/mysticalRegion';

import icon from '../../../assets/blessing/shui.png';

export const shuiBlessing: Blessing = {
  buff: {
    name: 'Shui',
    icon: icon,
    canStack: false,
    stats: undefined,
    onRoundStartEffects: [
      {
        kind: 'barrier',
        amount: {
          value: 3,
          stat: 'power',
        },
      },
    ],
    stacks: 1,
  },
  stacks: 1,
  rarity: 'mundane',
  restriction: 'custom',
};
