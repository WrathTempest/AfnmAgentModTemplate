import { Blessing } from '../../../types/mysticalRegion';

import icon from '../../../assets/blessing/consumption.png';

export const consumptionBlessing: Blessing = {
  buff: {
    name: 'Consumption',
    icon: icon,
    canStack: false,
    stats: {
      maxtoxicity: {
        value: 0.2,
        stat: 'maxtoxicity',
      },
    },
    stacks: 1,
  },
  stacks: 1,
  rarity: 'mundane',
  restriction: 'player',
};
