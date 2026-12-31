import { Technique } from '../../../../types/technique';
import { flag } from '../../../../util/flag';
import { moonlight, sunlight } from '../celestial';

import icon from '../../../../assets/techniques/celestial/lunarShift.png';
import { createUpgradeMapStepped } from '../../mastery/createUpgradeMap';

export const lunarShift: Technique = {
  name: 'Lunar Shift',
  icon: icon,
  type: 'celestial',
  realm: 'coreFormation',
  dropletCost: 2,
  requirements: [
    {
      buff: moonlight,
      amount: 1,
    },
  ],
  effects: [
    {
      kind: 'buffSelf',
      buff: {
        name: 'Lunar Shift',
        icon: icon,
        canStack: false,
        tooltip: 'Removed if there is any <name>Sunlight</name> at the end of the round.',
        stats: {
          power: {
            value: 0.5,
            stat: 'power',
          },
          celestialBoost: {
            value: 50,
            stat: undefined,
            upgradeKey: 'boost',
          },
        },
        onRoundEffects: [
          {
            kind: 'negate',
            condition: {
              kind: 'condition',
              condition: `${flag(sunlight.name)} > 0`,
            },
          },
        ],
        stacks: 1,
      },
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  upgradeMasteries: {
    boost: createUpgradeMapStepped(
      'boost',
      'empowered',
      'Increase <name>Celestial Boost</name> gained by <num>{change}%</num>.',
      20,
    ),
  },
};
