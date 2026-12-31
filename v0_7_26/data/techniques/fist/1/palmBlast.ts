import { Technique } from '../../../../types/technique';

import icon from '../../../../assets/techniques/fist/palmBlast.png';
import { flow } from '../flow';
import { createPowerUpgradeMap, createUpgradeMapSimple } from '../../mastery/createUpgradeMap';

export const palmBlast: Technique = {
  name: 'Palm Blast',
  icon: icon,
  type: 'fist',
  realm: 'bodyForging',
  costs: [
    {
      buff: flow,
      amount: 2,
    },
  ],
  effects: [
    {
      kind: 'buffSelf',
      buff: {
        name: 'Palm Blast',
        icon: icon,
        canStack: true,
        stats: {
          critchance: {
            value: 15,
            stat: undefined,
            scaling: 'stacks',
            upgradeKey: 'critChance',
          },
        },
        stacks: 1,
        onRoundEffects: [
          {
            kind: 'negate',
          },
        ],
      },
      amount: {
        value: 1,
        stat: undefined,
      },
    },
    {
      kind: 'damage',
      amount: {
        value: 2.2,
        stat: 'power',
        upgradeKey: 'power',
      },
    },
  ],
  upgradeMasteries: {
    basePower: createPowerUpgradeMap('power', 'empowered'),
    critChance: createUpgradeMapSimple(
      'critChance',
      'empowered',
      'Increase crit chance bonus by <num>{change}%</num>',
      false,
      {
        mundane: 1,
        qitouched: 2,
        empowered: 3,
        resplendent: 4,
        incandescent: 5,
        transcendent: 6,
      },
    ),
  },
};
