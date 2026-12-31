import { Blessing } from '../../../types/mysticalRegion';

import icon from '../../../assets/blessing/mortalClarity.png';

export const mortalClarityBlessing: Blessing = {
  buff: {
    name: 'Mortal Clarity',
    icon: icon,
    canStack: false,
    condition: {
      kind: 'hp',
      percentage: 30,
      mode: 'less',
    },
    stats: {
      critchance: {
        value: 20,
        stat: undefined,
      },
      critmultiplier: {
        value: 125,
        stat: undefined,
      },
    },
    stacks: 0,
  },
  stacks: 1,
  rarity: 'mundane',
};
