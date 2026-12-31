import { Blessing } from '../../../types/mysticalRegion';

import icon from '../../../assets/blessing/huo.png';
import fireOverlay from '../../../assets/monster/techniques/fire.png';

export const huoBlessing: Blessing = {
  buff: {
    name: 'Huo',
    icon: icon,
    canStack: true,
    stats: {
      power: {
        value: 0.03,
        stat: 'power',
        scaling: 'stacks',
      },
    },
    onRoundEffects: [
      {
        kind: 'add',
        amount: {
          value: 1,
          stat: undefined,
        },
      },
    ],
    stacks: 1,
    combatImage: {
      position: 'overlay',
      image: fireOverlay,
      baseOpacity: 0.1,
      stacksOpacity: 0.03,
      scroll: {
        direction: 'up',
        duration: 4000,
      },
    },
  },
  stacks: 1,
  rarity: 'mundane',
  restriction: 'custom',
};
