import { Technique } from '../../../../types';
import { createTemporaryHealthUpgradeMap } from '../../mastery/createUpgradeMap';
import { flow } from '../flow';

import icon from '../../../../assets/techniques/fist/perfectDodge.png';

export const perfectDodge: Technique = {
  name: 'Perfect Dodge',
  displayName: 'Golden Form',
  icon: icon,
  type: 'fist',
  realm: 'pillarCreation',
  costs: [
    {
      buff: flow,
      amount: 2,
    },
  ],
  effects: [
    {
      kind: 'temporaryHealth',
      amount: {
        value: 1,
        stat: 'power',
        upgradeKey: 'power',
      },
    },
    {
      kind: 'buffSelf',
      buff: {
        name: 'Golden Form',
        icon,
        type: 'fist',
        canStack: true,
        stats: {},
        beforeTechniqueEffects: [
          {
            kind: 'temporaryHealth',
            amount: {
              value: 0.3,
              stat: 'power',
              upgradeKey: 'power',
            },
          },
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
        value: 1,
        stat: undefined,
        multiplyByStanceLength: true,
      },
    },
  ],
  upgradeMasteries: {
    basePower: createTemporaryHealthUpgradeMap('power', 'empowered'),
  },
};
