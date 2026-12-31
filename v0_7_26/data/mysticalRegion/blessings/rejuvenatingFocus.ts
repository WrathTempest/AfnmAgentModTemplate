import { Blessing } from '../../../types';
import icon from '../../../assets/blessing/rejuvenatingFocus.png';

export const rejuvenatingFocus: Blessing = {
  buff: {
    name: 'Rejuvenating Focus',
    icon: icon,
    canStack: false,
    stats: {
      healingBoost: {
        value: 25,
        stat: undefined,
      },
    },
    stacks: 1,
  },
  stacks: 1,
  rarity: 'mundane',
  restriction: 'player',
};
