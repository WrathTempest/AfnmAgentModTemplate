import { Technique } from '../../../../types/technique';
import { flow } from '../flow';

import icon from '../../../../assets/techniques/fist/focusBlast.png';
import { createPowerUpgradeMap, createUpgradeMapStepped } from '../../mastery/createUpgradeMap';

export const innerWoundName = 'Inner Wound';

export const focusBlast: Technique = {
  name: 'Focus Blast',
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
      kind: 'damage',
      amount: {
        value: 2.475,
        stat: 'power',
        upgradeKey: 'power',
      },
    },
    {
      kind: 'buffTarget',
      buff: {
        name: innerWoundName,
        icon,
        canStack: true,
        stats: {
          vulnerability: {
            value: 50,
            stat: undefined,
            upgradeKey: 'vulnerability',
          },
        },
        afterTechniqueEffects: [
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
    vulnerability: createUpgradeMapStepped(
      'vulnerability',
      'empowered',
      'Increase vulnerability by <num>{change}%</num>',
      20,
    ),
  },
};
