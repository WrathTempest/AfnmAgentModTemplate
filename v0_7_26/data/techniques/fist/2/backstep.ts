import { Technique } from '../../../../types/technique';
import { flow } from '../flow';

import icon from '../../../../assets/techniques/fist/backstep.png';
import { createPowerUpgradeMap, createUpgradeMapStepped } from '../../mastery/createUpgradeMap';

export const backstep: Technique = {
  name: 'Backstep',
  icon: icon,
  type: 'fist',
  realm: 'meridianOpening',
  costs: [
    {
      buff: flow,
      amount: 1,
    },
  ],
  effects: [
    {
      kind: 'temporaryHealth',
      amount: {
        value: 1.5,
        stat: 'power',
        upgradeKey: 'power',
      },
    },
    {
      kind: 'buffSelf',
      buff: {
        name: 'Focused Footwork',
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
    basePower: createPowerUpgradeMap('power', 'empowered'),
    dr: createUpgradeMapStepped(
      'dr',
      'empowered',
      'Increase damage resistance bonus by <num>{change}%</num>',
      10,
    ),
  },
};
