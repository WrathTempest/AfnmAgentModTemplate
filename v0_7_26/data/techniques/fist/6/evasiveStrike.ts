import { Technique } from '../../../../types';
import {
  createDamageUpgradeMap,
  createTemporaryHealthUpgradeMap,
  createUpgradeMapStepped,
} from '../../mastery/createUpgradeMap';

import icon from '../../../../assets/techniques/fist/EvasiveStrike.png';

export const evasiveStrike: Technique = {
  name: 'Evasive Strike',
  displayName: 'Evasive Fist',
  icon: icon,
  type: 'fist',
  realm: 'lifeFlourishing',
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
        name: 'Evasive Strike',
        icon: icon,
        canStack: true,
        stats: {
          protection: {
            value: 30,
            stat: undefined,
            upgradeKey: 'protection',
          },
        },
        beforeTechniqueEffects: [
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
    power: createDamageUpgradeMap('power', 'empowered'),
    barrier: createTemporaryHealthUpgradeMap('barrier', 'empowered'),
    protection: createUpgradeMapStepped(
      'protection',
      'empowered',
      'Increase protection by <num>{change}</num>',
      10,
    ),
  },
};
