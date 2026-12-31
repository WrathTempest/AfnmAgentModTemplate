import { Technique } from '../../../../types/technique';
import { celestialRotation, moonlight, sunlight } from '../celestial';

import icon from '../../../../assets/techniques/celestial/moonStrike.png';
import { createPowerUpgradeMap } from '../../mastery/createUpgradeMap';

export const moonStrike: Technique = {
  name: 'Moon Strike',
  icon: icon,
  type: 'celestial',
  realm: 'bodyForging',
  requirements: [
    {
      buff: moonlight,
      amount: 1,
    },
  ],
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 1.35,
        stat: 'power',
        upgradeKey: 'power',
      },
    },
    {
      kind: 'buffSelf',
      buff: moonlight,
      amount: {
        value: 1,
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
