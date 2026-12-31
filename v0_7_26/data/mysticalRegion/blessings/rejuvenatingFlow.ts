import { Blessing } from '../../../types';
import icon from '../../../assets/blessing/rejuvenatingFlow.png';

export const rejuvenatingFlow: Blessing = {
  buff: {
    name: 'Rejuvenating Flow',
    icon: icon,
    canStack: false,
    stats: {
      healingBoost: {
        value: 10,
        stat: undefined,
      },
    },
    afterTechniqueEffects: [
      {
        kind: 'heal',
        amount: {
          value: 0.15,
          stat: 'power',
        },
      },
    ],
    stacks: 1,
  },
  stacks: 1,
  rarity: 'mundane',
};
