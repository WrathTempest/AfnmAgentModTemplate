import { Blessing } from '../../../types';
import icon from '../../../assets/blessing/heavensSelect.png';

export const heavensSelect: Blessing = {
  buff: {
    name: "Heaven's Select",
    icon: icon,
    canStack: false,
    stats: {
      overcrit: {
        value: 15,
        stat: undefined,
      },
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
