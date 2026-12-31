import { Technique } from '../../../../types/technique';
import { flow } from '../flow';

import icon from '../../../../assets/techniques/fist/meteorKick.png';
import {
  createCostUpgradeMap,
  createPowerUpgradeMap,
  createUpgradeMapSimple,
} from '../../mastery/createUpgradeMap';

export const meteorKick: Technique = {
  vfxPriority: 'featured',
  name: 'Meteor Kick',
  icon: icon,
  type: 'fist',
  realm: 'bodyForging',
  maxInstances: 1,
  costs: [
    {
      buff: flow,
      amount: 4,
      upgradeKey: 'cost',
    },
  ],
  effects: [
    {
      kind: 'buffSelf',
      buff: {
        name: 'Meteor Kick',
        icon: icon,
        canStack: false,
        stats: {
          damageBoost: {
            value: 20,
            stat: undefined,
            upgradeKey: 'damageBoost',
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
        value: 3.5,
        stat: 'power',
        upgradeKey: 'power',
      },
    },
  ],
  upgradeMasteries: {
    basePower: createPowerUpgradeMap('power', 'empowered'),
    cost: createCostUpgradeMap('cost', 'empowered', flow.name, -1),
    damageBoost: createUpgradeMapSimple(
      'damageBoost',
      'empowered',
      'Increase damage boost by <num>{change}%</num>',
      false,
      {
        mundane: undefined,
        qitouched: 2,
        empowered: 4,
        resplendent: 6,
        incandescent: 8,
        transcendent: 10,
      },
    ),
  },
};
