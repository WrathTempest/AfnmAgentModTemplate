import { Blessing } from '../../../types';
import icon from '../../../assets/blessing/energyAlignment.png';

export const energyAlignment: Blessing = {
  buff: {
    name: 'Energy Alignment',
    icon: icon,
    canStack: false,
    stats: {
      barrierBoost: {
        value: 15,
        stat: undefined,
      },
    },
    onRoundStartEffects: [
      {
        kind: 'barrier',
        amount: {
          value: 0.5,
          stat: 'power',
        },
      },
    ],
    stacks: 1,
  },
  stacks: 1,
  rarity: 'mundane',
};
