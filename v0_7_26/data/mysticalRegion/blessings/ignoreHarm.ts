import { Blessing } from '../../../types/mysticalRegion';

import icon from '../../../assets/blessing/ignoreHarm.png';

export const ignoreHarmBlessing: Blessing = {
  buff: {
    name: 'Ignore Harm',
    icon: icon,
    canStack: false,
    condition: {
      kind: 'hp',
      percentage: 75,
      mode: 'more',
    },
    stats: {
      protection: {
        value: 60,
        stat: undefined,
      },
    },
    stacks: 1,
  },
  stacks: 1,
  rarity: 'mundane',
};
