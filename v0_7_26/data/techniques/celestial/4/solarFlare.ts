import { Technique } from '../../../../types/technique';
import { celestialRotation, moonlight, sunlight } from '../celestial';

import icon from '../../../../assets/techniques/celestial/solarFlare.png';
import {
  createPowerUpgradeMap,
  createStacksInflictedUpgradeMap,
  createUpgradeMapSimple,
} from '../../mastery/createUpgradeMap';

export const solarBlisterName = 'Solar Blister';

export const solarFlare: Technique = {
  name: 'Solar Flare',
  icon: icon,
  type: 'celestial',
  realm: 'coreFormation',
  requirements: [
    {
      buff: sunlight,
      amount: 1,
    },
  ],
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 1.15,
        stat: 'power',
        upgradeKey: 'power',
      },
    },
    {
      kind: 'buffTarget',
      buff: {
        name: solarBlisterName,
        icon: icon,
        canStack: true,
        type: 'celestial',
        stats: {
          vulnerability: {
            value: 50,
            stat: undefined,
            upgradeKey: 'defense',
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
        value: 5,
        stat: undefined,
        upgradeKey: 'stacks',
      },
    },
    {
      kind: 'convertSelf',
      source: sunlight,
      target: moonlight,
      amount: {
        value: 1,
        stat: undefined,
        scaling: sunlight.name,
      },
      triggerKey: celestialRotation,
    },
  ],
  upgradeMasteries: {
    basePower: createPowerUpgradeMap('power', 'empowered'),
    stacks: createStacksInflictedUpgradeMap('stacks', 'empowered', solarBlisterName, 2),
    defensePower: createUpgradeMapSimple(
      'defense',
      'empowered',
      `Increase vulnerability by a further <num>{change}%</num>.`,
      false,
      {
        mundane: 10,
        qitouched: 15,
        empowered: 20,
        resplendent: 25,
        incandescent: 30,
        transcendent: 35,
      },
      (value: number) => Math.floor(value),
    ),
  },
};
