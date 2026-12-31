import { crashingMountainVfx } from '../../../vfx/signatures/crashing-mountain';
import { Technique } from '../../../../types/technique';
import { flow } from '../flow';

import icon from '../../../../assets/techniques/fist/crashingMountain.png';
import {
  createPowerUpgradeMap,
  createCostUpgradeMap,
  createUpgradeMapStepped,
} from '../../mastery/createUpgradeMap';

export const crashingMountain: Technique = {
  vfx: [crashingMountainVfx],
  vfxPriority: 'featured',
  name: 'Crashing Mountain',
  icon: icon,
  type: 'fist',
  realm: 'meridianOpening',
  maxInstances: 1,
  costs: [
    {
      buff: flow,
      amount: 8,
      upgradeKey: 'cost',
    },
  ],
  effects: [
    {
      kind: 'buffSelf',
      buff: {
        name: 'Crashing Mountain',
        icon: icon,
        canStack: false,
        stats: {
          critchance: {
            value: 30,
            stat: undefined,
            upgradeKey: 'critchance',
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
        value: 5.775,
        stat: 'power',
        upgradeKey: 'power',
      },
    },
  ],
  upgradeMasteries: {
    basePower: createPowerUpgradeMap('power', 'empowered'),
    cost: createCostUpgradeMap('cost', 'empowered', flow.name, -2),
    critchance: createUpgradeMapStepped(
      'critchance',
      'empowered',
      'Increase critical strike chance bonus by <num>{change}%</num>',
      10,
    ),
  },
};
