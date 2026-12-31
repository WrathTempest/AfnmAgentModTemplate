import { Technique } from '../../../../types/technique';
import { celestialRotation, moonlight, sunlight } from '../celestial';

import icon from '../../../../assets/techniques/celestial/moonBlast.png';
import { createPowerUpgradeMap } from '../../mastery/createUpgradeMap';

export const lunarVulnerabilityName = 'Lunar Vulnerability';

export const moonBlast: Technique = {
  name: 'Moon Blast',
  icon: icon,
  type: 'celestial',
  realm: 'pillarCreation',
  requirements: [
    {
      buff: moonlight,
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
      kind: 'buffTarget',
      buff: {
        name: lunarVulnerabilityName,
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
  },
};
