import { Blessing } from '../../../types';
import icon from '../../../assets/blessing/worldsFavor.png';

export const worldsFavor: Blessing = {
  buff: {
    name: "World's Favor",
    icon: icon,
    canStack: false,
    stats: {
      overcrit: {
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
