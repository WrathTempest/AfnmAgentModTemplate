import { Blessing } from '../../../types';
import icon from '../../../assets/blessing/energyInflux.png';

export const energyInflux: Blessing = {
  buff: {
    name: 'Energy Influx',
    icon: icon,
    canStack: false,
    stats: {
      barrierBoost: {
        value: 35,
        stat: undefined,
      },
    },
    stacks: 1,
  },
  stacks: 1,
  rarity: 'mundane',
  restriction: 'player',
};
