import { Technique } from '../../../../types';
import { flag } from '../../../../util/flag';
import { moonlight, sunlight } from '../celestial';

import icon from '../../../../assets/techniques/celestial/harmonicAttunement.png';
import { createStacksUpgradeMap, createUpgradeMapSimple } from '../../mastery/createUpgradeMap';

export const harmonicAttunement: Technique = {
  name: 'Harmonic Attunement',
  icon: icon,
  type: 'celestial',
  realm: 'pillarCreation',
  maxInstances: 1,
  effects: [
    {
      kind: 'buffSelf',
      buff: {
        name: 'Harmonic Attunement',
        icon: icon,
        canStack: true,
        tooltip:
          'After each technique lose a stack if your <name>Sunlight</name> and <name>Moonlight</name> are not equal.',
        stats: {
          celestialBoost: {
            value: 50,
            stat: undefined,
            upgradeKey: 'buffPower',
          },
        },
        afterTechniqueEffects: [
          {
            kind: 'add',
            condition: {
              kind: 'condition',
              condition: `${flag(sunlight.name)} != ${flag(moonlight.name)}`,
            },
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
  ],
  upgradeMasteries: {
    stacks: createStacksUpgradeMap('stacks', 'empowered', 'Harmonic Attunement', 3),
    buffPower: createUpgradeMapSimple(
      'buffPower',
      'empowered',
      `Increase boost by a further <num>{change}%</num>.`,
      false,
      {
        mundane: undefined,
        qitouched: undefined,
        empowered: 5,
        resplendent: 10,
        incandescent: 15,
        transcendent: 20,
      },
      (value: number) => Math.floor(value),
    ),
  },
};
