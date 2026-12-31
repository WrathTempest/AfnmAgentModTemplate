import { Technique } from '../../../../types';
import {
  createDamageUpgradeMap,
  createTemporaryHealthUpgradeMap,
} from '../../mastery/createUpgradeMap';

import icon from '../../../../assets/techniques/fist/flickerFist.png';

export const flickerFist: Technique = {
  name: 'Flicker Fist',
  icon: icon,
  type: 'fist',
  realm: 'pillarCreation',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.85,
        stat: 'power',
        upgradeKey: 'power',
      },
    },
    {
      kind: 'temporaryHealth',
      amount: {
        value: 0.55,
        stat: 'power',
        upgradeKey: 'barrier',
      },
    },
    {
      kind: 'buffSelf',
      buff: {
        name: 'Flicker Fist',
        icon: icon,
        type: 'fist',
        canStack: true,
        stats: undefined,
        beforeTechniqueEffects: [
          {
            kind: 'damage',
            amount: {
              value: 0.3,
              stat: 'power',
              upgradeKey: 'power',
            },
          },
          {
            kind: 'temporaryHealth',
            amount: {
              value: 0.15,
              stat: 'power',
              upgradeKey: 'barrier',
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
    basePower: createDamageUpgradeMap('power', 'empowered'),
    barrier: createTemporaryHealthUpgradeMap('barrier', 'empowered'),
  },
};
