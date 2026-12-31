import { Blessing } from '../../../types/mysticalRegion';

import icon from '../../../assets/blessing/gangtie.png';

export const gangtieBlessing: Blessing = {
  buff: {
    name: 'Gangtie',
    icon,
    canStack: false,
    stats: undefined,
    onRoundEffects: [
      {
        kind: 'buffSelf',
        buff: {
          name: 'Gangtie Sprout',
          icon,
          canStack: true,
          stats: {
            protection: {
              value: 5,
              stat: undefined,
              scaling: 'stacks',
              max: {
                value: 50,
                stat: undefined,
              },
            },
          },
          beforeTechniqueEffects: [
            {
              kind: 'damage',
              amount: {
                value: 0.1,
                stat: 'power',
                scaling: 'stacks',
              },
            },
          ],
          stacks: 1,
          combatImage: {
            position: 'arc',
            image: icon,
            baseScale: 0.4,
          },
        },
        amount: {
          value: 1,
          stat: undefined,
        },
      },
    ],
    stacks: 1,
  },
  stacks: 1,
  rarity: 'qitouched',
  restriction: 'custom',
};
