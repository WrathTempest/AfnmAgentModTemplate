import { Technique } from '../../../../types';
import { flow } from '../flow';

import icon from '../../../../assets/techniques/fist/targetPressurepoint.png';

export const trueStrikeName = 'True Strike';

export const targetPressurepoint: Technique = {
  vfxPriority: 'featured',
  name: 'Target Pressurepoint',
  displayName: 'True Strike',
  icon: icon,
  type: 'fist',
  realm: 'pillarCreation',
  costs: [
    {
      buff: flow,
      amount: 5,
    },
  ],
  tooltip: 'Gain {buff}.',
  effects: [
    {
      kind: 'buffSelf',
      buff: {
        name: trueStrikeName,
        icon: icon,
        canStack: true,
        stats: {
          critchance: {
            value: 100,
            stat: undefined,
          },
        },
        tooltip: 'Removed after the next technique.',
        afterTechniqueEffects: [
          {
            kind: 'add',
            amount: {
              value: -1,
              stat: undefined,
            },
          },
        ],
        stacks: 1,
      },
      amount: {
        value: 2,
        stat: undefined,
      },
    },
  ],
};
