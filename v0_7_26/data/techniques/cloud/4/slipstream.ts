import { Technique } from '../../../../types/technique';
import { galeAspect, mistAspect, thunderAspect } from '../cloud';

import icon from '../../../../assets/techniques/cloud/slipstream.png';
import { createStacksUpgradeMap, createUpgradeMapSimple } from '../../mastery/createUpgradeMap';

export const slipstream: Technique = {
  name: 'Slipstream',
  icon: icon,
  type: 'cloud',
  realm: 'coreFormation',
  effects: [
    {
      kind: 'buffSelf',
      buff: {
        name: 'Slipstream',
        icon: icon,
        canStack: true,
        stats: {
          critchance: {
            value: 0.2,
            stat: undefined,
            scaling: thunderAspect.name,
            max: {
              value: 20,
              stat: undefined,
              upgradeKey: 'critchance',
            },
          },
          critmultiplier: {
            value: 0.5,
            stat: undefined,
            scaling: mistAspect.name,
            max: {
              value: 50,
              stat: undefined,
              upgradeKey: 'critmultiplier',
            },
          },
          power: {
            value: 0.0045,
            stat: 'power',
            scaling: galeAspect.name,
            max: {
              value: 0.45,
              stat: 'power',
              upgradeKey: 'power',
            },
          },
        },
        onRoundEffects: [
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
        value: 3,
        stat: undefined,
        upgradeKey: 'stacks',
      },
    },
  ],
  upgradeMasteries: {
    critchance: createUpgradeMapSimple(
      'critchance',
      'resplendent',
      `Increase maximum critical chance buff by <num>{change}%</num>.`,
      false,
      {
        mundane: undefined,
        qitouched: undefined,
        empowered: undefined,
        resplendent: 4,
        incandescent: 8,
        transcendent: 12,
      },
    ),
    critdam: createUpgradeMapSimple(
      'critmultiplier',
      'resplendent',
      `Increase maximum critical multiplier buff by <num>{change}%</num>.`,
      false,
      {
        mundane: undefined,
        qitouched: undefined,
        empowered: undefined,
        resplendent: 15,
        incandescent: 20,
        transcendent: 25,
      },
    ),
    maxPower: createUpgradeMapSimple(
      'power',
      'resplendent',
      `Increase maximum power buff by <num>{change}%</num>.`,
      false,
      {
        mundane: undefined,
        qitouched: undefined,
        empowered: undefined,
        resplendent: 0.15,
        incandescent: 0.2,
        transcendent: 0.25,
      },
      (num) => Math.floor(num * 100),
    ),
    stacks: createStacksUpgradeMap('stacks', 'empowered', 'Slipstream', 1),
  },
};
