import { Technique } from '../../../../../types';
import { shadowSickness } from '../../../../mine/shadowSickness';

import icon from '../../../../../assets/techniques/none/taintedShield.png';

export const taintedShield: Technique = {
  name: 'Tainted Shield',
  icon: icon,
  type: 'none',
  noneType: 'Shadow',
  maxInstances: 1,
  realm: 'pillarCreation',
  effects: [
    {
      kind: 'buffSelf',
      buff: {
        name: 'Tainted Shield',
        icon: icon,
        canStack: true,
        stats: {
          barrierMitigation: {
            value: 1,
            stat: undefined,
            scaling: 'stacks',
          },
        },
        onRoundEffects: [
          {
            kind: 'negate',
          },
        ],
        stacks: 1,
      },
      amount: {
        value: 1,
        stat: undefined,
        scaling: shadowSickness.name,
      },
    },
  ],
};
