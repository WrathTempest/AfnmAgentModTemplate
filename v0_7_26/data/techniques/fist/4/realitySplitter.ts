import { realitySplitterVfx } from '../../../vfx/signatures/reality-splitter';
import { Technique } from '../../../../types/technique';
import { flow } from '../flow';

import icon from '../../../../assets/techniques/fist/realitySplitter.png';
import {
  createPowerUpgradeMap,
  createCostUpgradeMap,
  createUpgradeMapStepped,
} from '../../mastery/createUpgradeMap';

export const realitySplitter: Technique = {
  vfx: [realitySplitterVfx],
  vfxPriority: 'featured',
  name: 'Reality Splitter',
  icon: icon,
  type: 'fist',
  dropletCost: 1,
  realm: 'coreFormation',
  maxInstances: 1,
  costs: [
    {
      buff: flow,
      amount: 15,
      upgradeKey: 'cost',
    },
  ],
  effects: [
    {
      kind: 'buffSelf',
      buff: {
        name: 'Reality Splitter',
        icon: icon,
        canStack: false,
        stats: {
          critchance: {
            value: 40,
            stat: undefined,
            upgradeKey: 'critchance',
          },
          critmultiplier: {
            value: 80,
            stat: undefined,
            upgradeKey: 'critmult',
          },
        },
        onRoundEffects: [
          {
            kind: 'negate',
          },
        ],
        stacks: 1,
      },
      amount: {
        value: 1,
        stat: undefined,
      },
    },
    {
      kind: 'damage',
      amount: {
        value: 8,
        stat: 'power',
        upgradeKey: 'power',
      },
    },
  ],
  upgradeMasteries: {
    basePower: createPowerUpgradeMap('power', 'empowered'),
    cost: createCostUpgradeMap('cost', 'empowered', flow.name, -5),
    critchance: createUpgradeMapStepped(
      'critchance',
      'empowered',
      'Increase the crit chance buff by <num>{change}%</num>',
      20,
    ),
    critmult: createUpgradeMapStepped(
      'critmult',
      'empowered',
      'Increase the crit multiplier buff by <num>{change}%</num>',
      40,
    ),
  },
};
