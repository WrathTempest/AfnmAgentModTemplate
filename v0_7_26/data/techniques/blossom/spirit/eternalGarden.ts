import { Technique } from '../../../../types';
import { fatalFlora } from '../blossom';

import icon from '../../../../assets/techniques/blossom/fertilizeWithDeath.png';

export const eternalGarden: Technique = {
  name: 'Eternal Garden',
  icon: icon,
  type: 'blossom',
  realm: 'pillarCreation',
  dropletCost: 3,
  maxInstances: 1,
  effects: [
    {
      kind: 'buffSelf',
      buff: {
        name: 'Eternal Garden',
        icon: icon,
        canStack: false,
        stats: undefined,
        onRoundStartEffects: [
          {
            kind: 'buffSelf',
            buff: fatalFlora,
            amount: {
              value: 1,
              stat: undefined,
            },
          },
        ],
        stacks: 1,
      },
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};
