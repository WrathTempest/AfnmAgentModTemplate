import { Technique } from '../../../../types';
import { createStacksUpgradeMap, createUpgradeMapStepped } from '../../mastery/createUpgradeMap';
import { flow } from '../flow';

import icon from '../../../../assets/techniques/fist/baihuStance.png';
import { stanceBuffType } from '../fistBuffs';

export const baihuStance: Technique = {
  name: 'Baihu Stance',
  icon: icon,
  type: 'fist',
  realm: 'pillarCreation',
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
        name: 'Baihu Stance',
        icon: icon,
        canStack: true,
        buffType: stanceBuffType,
        stats: {
          protection: {
            value: 20,
            stat: undefined,
            upgradeKey: 'protection',
          },
          power: {
            value: 0.2,
            stat: 'power',
            upgradeKey: 'power',
          },
        },
        stacks: 1,
        beforeTechniqueEffects: [
          {
            kind: 'add',
            amount: {
              value: -1,
              stat: undefined,
            },
          },
        ],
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
    protection: createUpgradeMapStepped(
      'protection',
      'empowered',
      'Increase protection bonus by <num>{change}</num>',
      10,
    ),
    power: createUpgradeMapStepped(
      'power',
      'empowered',
      'Increase power bonus by <num>{change}%</num>',
      0.1,
      false,
      (value) => Math.floor(value * 100),
    ),
  },
};
