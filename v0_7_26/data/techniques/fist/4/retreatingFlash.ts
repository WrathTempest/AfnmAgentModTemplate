import { Technique } from '../../../../types/technique';
import { flow } from '../flow';

import icon from '../../../../assets/techniques/fist/retreatingFlash.png';
import { createStacksUpgradeMap, createUpgradeMapStepped } from '../../mastery/createUpgradeMap';

export const retreatingFlash: Technique = {
  name: 'Retreating Flash',
  icon: icon,
  type: 'fist',
  realm: 'coreFormation',
  stanceRestriction: 'finisher',
  effects: [
    {
      kind: 'buffSelf',
      buff: flow,
      amount: {
        value: 6,
        stat: undefined,
        upgradeKey: 'stacks',
      },
    },
    {
      kind: 'buffSelf',
      buff: {
        name: 'Retreating Flash',
        icon,
        canStack: true,
        stats: {
          dr: {
            value: 30,
            stat: undefined,
            upgradeKey: 'dr',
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
    stacks: createStacksUpgradeMap('stacks', 'empowered', flow.name, 2),
    dr: createUpgradeMapStepped(
      'dr',
      'empowered',
      'Increase damage resistance by <num>{change}%</num>',
      10,
    ),
  },
};
