import { Blessing } from '../../../types/mysticalRegion';

import overlay from '../../../assets/blessing/chaoxiOverlay.png';
import icon from '../../../assets/blessing/chaoxi.png';

export const chaoxiBlessing: Blessing = {
  buff: {
    name: 'Chaoxi',
    icon,
    canStack: false,
    stats: undefined,
    onRoundStartEffects: [
      {
        kind: 'barrier',
        amount: {
          value: 2.2,
          stat: 'power',
        },
      },
      {
        kind: 'barrier',
        condition: {
          kind: 'hp',
          mode: 'less',
          percentage: 50,
        },
        amount: {
          value: 2.2,
          stat: 'power',
        },
      },
    ],
    tooltip:
      'Gain {barrier.amount} barrier at the start of each round. When less than <num>50%</num> health, double it.',
    stacks: 1,
    combatImage: {
      position: 'overlay',
      image: overlay,
      baseOpacity: 0.2,
      scroll: {
        duration: 6000,
        direction: 'down',
      },
    },
  },
  stacks: 1,
  rarity: 'qitouched',
  restriction: 'custom',
};
