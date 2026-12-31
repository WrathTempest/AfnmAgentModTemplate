import { Technique } from '../../../../types/technique';
import { celestialRotation, lunarAttunement, moonlight, sunlight } from '../celestial';

import icon from '../../../../assets/techniques/celestial/lunarRebuke.png';
import {
  createPowerUpgradeMap,
  createStacksInflictedUpgradeMap,
} from '../../mastery/createUpgradeMap';

export const lunarRebuke: Technique = {
  name: 'Lunar Rebuke',
  icon: icon,
  type: 'celestial',
  realm: 'meridianOpening',
  maxInstances: 1,
  requirements: [
    {
      buff: moonlight,
      amount: 1,
    },
    {
      buff: lunarAttunement,
      amount: 3,
    },
  ],
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 2.5,
        stat: 'power',
        upgradeKey: 'power',
      },
    },
    {
      kind: 'buffTarget',
      buff: {
        name: 'Lunar Rebuke',
        icon,
        canStack: true,
        stats: {
          vulnerability: {
            value: 30,
            stat: undefined,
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
    {
      kind: 'convertSelf',
      source: moonlight,
      target: sunlight,
      amount: {
        value: 1,
        stat: undefined,
        scaling: moonlight.name,
      },
      triggerKey: celestialRotation,
    },
  ],
  upgradeMasteries: {
    basePower: createPowerUpgradeMap('power', 'empowered'),
    stacks: createStacksInflictedUpgradeMap('stacks', 'empowered', 'Lunar Rebuke', 1),
  },
};
