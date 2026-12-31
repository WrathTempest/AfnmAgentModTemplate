import { Technique } from '../../../../types/technique';
import { bloodCorruption } from '../blood';

import { createPowerUpgradeMap, createUpgradeMapSimple } from '../../mastery/createUpgradeMap';

import icon from '../../../../assets/techniques/blood/CongealedBarricade.png';

export const congealedBarricade: Technique = {
  name: 'Congealed Barricade',
  icon: icon,
  type: 'blood',
  realm: 'lifeFlourishing',
  requirements: [
    {
      buff: bloodCorruption,
      amount: 3,
    },
  ],
  effects: [
    {
      kind: 'damageSelf',
      amount: {
        value: 0.09,
        stat: 'maxhp',
        upgradeKey: 'hpCost',
      },
      damageType: 'true',
    },
    {
      kind: 'barrier',
      amount: {
        value: 3,
        stat: 'power',
        upgradeKey: 'power',
      },
    },
    {
      kind: 'buffSelf',
      buff: {
        name: 'Congealed Barricade',
        icon: icon,
        canStack: true,
        stats: undefined,
        stacks: 1,
        onRoundEffects: [
          {
            kind: 'consumeSelf',
            buff: bloodCorruption,
            amount: {
              value: 3,
              stat: undefined,
              scaling: 'stacks',
            },
          },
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
  ],
  upgradeMasteries: {
    hpCost: createUpgradeMapSimple(
      'hpCost',
      'empowered',
      `Reduce health lost by <num>{change}%</num>.`,
      false,
      {
        mundane: undefined,
        qitouched: undefined,
        empowered: undefined,
        resplendent: -0.01,
        incandescent: -0.02,
        transcendent: -0.03,
      },
      (value: number) => Math.floor(value * -100),
    ),
    basePower: createPowerUpgradeMap('power', 'empowered'),
  },
};
