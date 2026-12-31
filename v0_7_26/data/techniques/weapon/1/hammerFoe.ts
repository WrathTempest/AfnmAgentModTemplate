import { Technique } from '../../../../types/technique';
import { metalShard } from '../weapon';

import icon from '../../../../assets/techniques/weapon/hammerFoe.png';
import {
  createPowerUpgradeMap,
  createStacksInflictedUpgradeMap,
  createStacksUpgradeMap,
  createUpgradeMapSimple,
} from '../../mastery/createUpgradeMap';

export const crackedBladeName = 'Cracked Blade';

export const hammerFoe: Technique = {
  name: 'Hammer Foe',
  icon: icon,
  type: 'weapon',
  realm: 'bodyForging',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.72,
        stat: 'power',
        upgradeKey: 'power',
      },
    },
    {
      kind: 'buffSelf',
      buff: metalShard,
      amount: {
        value: 1,
        stat: undefined,
        upgradeKey: 'stacks',
      },
    },
    {
      kind: 'buffTarget',
      buff: {
        name: crackedBladeName,
        icon: icon,
        canStack: true,
        type: 'weapon',
        stats: {
          weakness: {
            value: 15,
            stat: undefined,
            upgradeKey: 'debuff',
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
        value: 2,
        stat: undefined,
        upgradeKey: 'crackedBladeStacks',
      },
    },
  ],
  upgradeMasteries: {
    basePower: createPowerUpgradeMap('power', 'empowered'),
    stacks: createStacksUpgradeMap('stacks', 'empowered', metalShard.name, 1),
    crackedBladeStacks: createStacksInflictedUpgradeMap(
      'crackedBladeStacks',
      'empowered',
      crackedBladeName,
      1,
    ),
    debuff: createUpgradeMapSimple(
      'debuff',
      'empowered',
      `Increase weakness by a further <num>{change}%</num>.`,
      false,
      {
        mundane: 2,
        qitouched: 4,
        empowered: 6,
        resplendent: 8,
        incandescent: 10,
        transcendent: 12,
      },
      (value: number) => Math.floor(value),
    ),
  },
};
