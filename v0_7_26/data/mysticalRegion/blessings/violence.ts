import { Blessing } from '../../../types/mysticalRegion';

import icon from '../../../assets/blessing/violence.png';

export const violenceBlessing: Blessing = {
  buff: {
    name: 'Violence',
    icon: icon,
    canStack: false,
    stats: {
      power: {
        value: 0.2,
        stat: 'power',
      },
    },
    stacks: 1,
  },
  stacks: 1,
  rarity: 'mundane',
};
