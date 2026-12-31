import { Technique } from '../../../../types/technique';
import { celestialRotation, moonlight, sunlight } from '../celestial';

import icon from '../../../../assets/techniques/celestial/sunBlast.png';
import { createPowerUpgradeMap } from '../../mastery/createUpgradeMap';

export const solarBlazeName = 'Solar Blaze';

export const sunBlast: Technique = {
  name: 'Sun Blast',
  icon: icon,
  type: 'celestial',
  realm: 'pillarCreation',
  requirements: [
    {
      buff: sunlight,
      amount: 5,
    },
  ],
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 2,
        stat: 'power',
        upgradeKey: 'power',
      },
    },
    {
      kind: 'buffSelf',
      buff: {
        name: solarBlazeName,
        icon,
        canStack: true,
        stats: {
          power: {
            value: 0.3,
            stat: 'power',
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
  },
};
