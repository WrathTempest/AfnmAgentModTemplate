import { Blessing } from '../../../types';
import icon from '../../../assets/blessing/stiflingIntensity.png';

export const stiflingIntensity: Blessing = {
  buff: {
    name: 'Stifling Intensity',
    icon: icon,
    canStack: false,
    stats: {
      damageBoost: {
        value: 30,
        stat: undefined,
      },
    },
    stacks: 1,
  },
  stacks: 1,
  rarity: 'mundane',
};
