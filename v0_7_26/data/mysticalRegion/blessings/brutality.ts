import { Blessing } from '../../../types/mysticalRegion';

import icon from '../../../assets/blessing/brutality.png';

export const brutalityBlessing: Blessing = {
  buff: {
    name: 'Brutality',
    icon: icon,
    canStack: false,
    stats: {
      critmultiplier: {
        value: 50,
        stat: undefined,
      },
    },
    stacks: 1,
  },
  stacks: 1,
  rarity: 'mundane',
  restriction: 'player',
};
