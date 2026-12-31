import { Technique } from '../../../../types/technique';
import { flow } from '../flow';

import icon from '../../../../assets/techniques/fist/craneStance.png';
import { createStacksUpgradeMap, createUpgradeMapStepped } from '../../mastery/createUpgradeMap';
import { stanceBuffType } from '../fistBuffs';

export const craneStance: Technique = {
  name: 'Crane Stance',
  icon: icon,
  type: 'fist',
  realm: 'bodyForging',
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
        name: 'Crane Stance',
        icon: icon,
        canStack: true,
        buffType: stanceBuffType,
        stats: {
          dr: {
            value: 30,
            stat: undefined,
            upgradeKey: 'dr',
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
    dr: createUpgradeMapStepped(
      'dr',
      'empowered',
      'Increase damage resistance bonus by <num>{change}%</num>',
      10,
    ),
  },
};
