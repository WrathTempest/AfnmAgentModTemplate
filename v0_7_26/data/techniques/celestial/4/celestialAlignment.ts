import { Technique } from '../../../../types/technique';
import { moonlight, sunlight } from '../celestial';

import icon from '../../../../assets/techniques/celestial/celestialAlignment.png';
import { createStacksUpgradeMap, createUpgradeMapStepped } from '../../mastery/createUpgradeMap';

export const celestialAlignment: Technique = {
  name: 'Celestial Alignment',
  icon: icon,
  type: 'celestial',
  realm: 'coreFormation',
  costs: [
    {
      buff: sunlight,
      amount: 1,
    },
    {
      buff: moonlight,
      amount: 1,
    },
  ],
  effects: [
    {
      kind: 'buffSelf',
      buff: {
        name: 'Celestial Alignment',
        icon: icon,
        canStack: true,
        stats: {
          celestialBoost: {
            value: 30,
            stat: undefined,
            upgradeKey: 'boost',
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
    stacks: createStacksUpgradeMap('stacks', 'empowered', 'Celestial Alignment', 1),
    boost: createUpgradeMapStepped(
      'boost',
      'empowered',
      'Increase <name>Celestial Boost</name> gained by <num>{change}%</num>.',
      20,
    ),
  },
};
