import { Technique } from '../../../../types/technique';
import { bloodCorruption } from '../blood';

import icon from '../../../../assets/techniques/blood/cleanseBlood.png';
import {
  createHealingUpgradeMap,
  createStacksUpgradeMap,
  createUpgradeMapStepped,
} from '../../mastery/createUpgradeMap';
import { flag } from '../../../../util/flag';

export const cleanseBlood: Technique = {
  name: 'Cleanse Blood',
  icon: icon,
  type: 'blood',
  realm: 'bodyForging',
  effects: [
    {
      kind: 'buffSelf',
      buff: {
        name: 'Cleanse Blood',
        icon: icon,
        canStack: true,
        type: 'blood',
        stats: {
          bloodBoost: {
            value: 33,
            stat: undefined,
            upgradeKey: 'bloodBoost',
          },
        },
        stacks: 1,
        tooltip:
          'After each technique if you have {consumeSelf.buff} then consume {consumeSelf.amount} of {consumeSelf.buff} and heal {heal.amount} health. At the end of each round lose a stack.',
        afterTechniqueEffects: [
          {
            kind: 'heal',
            condition: {
              kind: 'condition',
              condition: `${flag(bloodCorruption.name)} > 0`,
            },
            amount: {
              value: 0.6,
              stat: 'power',
              upgradeKey: 'healing',
            },
          },
          {
            kind: 'consumeSelf',
            condition: {
              kind: 'condition',
              condition: `${flag(bloodCorruption.name)} > 0`,
            },
            buff: bloodCorruption,
            amount: {
              value: 1,
              stat: undefined,
            },
          },
        ],
        onRoundEffects: [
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
        value: 3,
        stat: undefined,
        upgradeKey: 'stacks',
      },
    },
  ],
  upgradeMasteries: {
    stacks: createStacksUpgradeMap('stacks', 'empowered', 'Cleanse Blood', 1),
    bloodBoost: createUpgradeMapStepped(
      'bloodBoost',
      'empowered',
      'Increase <name>Blood Boost</name> by <num>{change}%</num>.',
      15,
    ),
    healing: createHealingUpgradeMap('healing', 'empowered'),
  },
};
