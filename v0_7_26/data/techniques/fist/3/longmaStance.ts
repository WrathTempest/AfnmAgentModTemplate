import { Technique } from '../../../../types/technique';

import icon from '../../../../assets/techniques/fist/stabilizeFooting.png';
import { flow } from '../flow';
import { createStacksUpgradeMap, createUpgradeMapStepped } from '../../mastery/createUpgradeMap';
import { stanceBuffType } from '../fistBuffs';

export const longmaStance: Technique = {
  name: 'Longma Stance',
  icon: icon,
  type: 'fist',
  realm: 'qiCondensation',
  effects: [
    {
      kind: 'buffSelf',
      buff: flow,
      amount: {
        value: 3,
        stat: undefined,
        upgradeKey: 'stacks',
      },
    },
    {
      kind: 'buffSelf',
      buff: {
        name: 'Longma Stance',
        icon: icon,
        canStack: true,
        buffType: stanceBuffType,
        stats: {
          temphpBoost: {
            value: 30,
            stat: undefined,
            upgradeKey: 'temphpBoost',
          },
          critmultiplier: {
            value: 30,
            stat: undefined,
            upgradeKey: 'critmultiplier',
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
    temphpBoost: createUpgradeMapStepped(
      'temphpBoost',
      'empowered',
      'Increase temporary health boost by <num>{change}%</num>',
      10,
    ),
    critmultiplier: createUpgradeMapStepped(
      'critmultiplier',
      'empowered',
      'Increase critical multiplier by <num>{change}%</num>',
      10,
    ),
  },
};
