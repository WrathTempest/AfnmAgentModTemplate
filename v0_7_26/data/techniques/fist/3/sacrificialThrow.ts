import { Technique } from '../../../../types/technique';

import icon from '../../../../assets/techniques/fist/sacrificialThrow.png';
import {
  createTemporaryHealthUpgradeMap,
  createUpgradeMapStepped,
} from '../../mastery/createUpgradeMap';

export const sacrificialThrow: Technique = {
  name: 'Sacrificial Throw',
  icon: icon,
  type: 'fist',
  realm: 'qiCondensation',
  stanceRestriction: 'finisher',
  effects: [
    {
      kind: 'temporaryHealth',
      amount: {
        value: 2,
        stat: 'power',
        upgradeKey: 'temporaryHealth',
      },
    },
    {
      kind: 'buffTarget',
      buff: {
        name: 'Sacrificial Throw',
        icon: icon,
        canStack: true,
        stats: {
          weakness: {
            value: 30,
            stat: undefined,
            upgradeKey: 'weakness',
          },
          vulnerability: {
            value: 30,
            stat: undefined,
            upgradeKey: 'vulnerability',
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
    temporaryHealth: createTemporaryHealthUpgradeMap('temporaryHealth', 'empowered'),
    weakness: createUpgradeMapStepped(
      'weakness',
      'empowered',
      'Increase weakness by <num>{change}%</num>',
      10,
    ),
    vulnerability: createUpgradeMapStepped(
      'vulnerability',
      'empowered',
      'Increase vulnerability by <num>{change}%</num>',
      10,
    ),
  },
};
