import { Blessing } from '../../../types/mysticalRegion';

import icon from '../../../assets/blessing/desperateFury.png';

export const desperateFuryBlessing: Blessing = {
  buff: {
    name: 'Desperate Fury',
    icon: icon,
    canStack: false,
    condition: {
      kind: 'hp',
      percentage: 30,
      mode: 'less',
    },
    stats: {
      power: {
        value: 0.5,
        stat: 'power',
      },
    },
    stacks: 1,
  },
  stacks: 1,
  rarity: 'mundane',
};
