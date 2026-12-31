import { Blessing } from '../../../types/mysticalRegion';

import fireOverlay from '../../../assets/monster/techniques/fire.png';
import icon from '../../../assets/blessing/riZhu.png';
import flareIcon from '../../../assets/blessing/riZhuFlare.png';

export const riZhuBlessing: Blessing = {
  buff: {
    name: 'Ri Zhu',
    icon,
    canStack: true,
    stats: {
      power: {
        value: 0.03,
        stat: 'power',
        scaling: 'stacks',
        max: {
          value: 0.9,
          stat: 'power',
        },
      },
    },
    beforeTechniqueEffects: [
      {
        kind: 'buffSelf',
        buff: {
          name: 'Ri Zhu Flare',
          icon: flareIcon,
          canStack: true,
          stats: undefined,
          onRoundEffects: [
            {
              kind: 'damage',
              amount: {
                value: 1.5,
                stat: 'power',
              },
            },
            {
              kind: 'negate',
            },
          ],
          stacks: 1,
          combatImage: {
            position: 'scatter',
            image: flareIcon,
          },
        },
        amount: {
          value: 1,
          stat: undefined,
        },
      },
    ],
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
  rarity: 'qitouched',
  restriction: 'custom',
};
