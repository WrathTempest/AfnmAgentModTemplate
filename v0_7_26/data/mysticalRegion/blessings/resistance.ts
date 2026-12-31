import { Blessing } from '../../../types/mysticalRegion';

import icon from '../../../assets/blessing/resistance.png';

export const resistanceBlessing: Blessing = {
  buff: {
    name: 'Resistance',
    icon: icon,
    canStack: false,
    stats: {
      protection: {
        value: 20,
        stat: undefined,
      },
    },
    stacks: 1,
  },
  stacks: 1,
  rarity: 'mundane',
};
