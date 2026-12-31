import { Technique } from '../../../../types/technique';
import { celestialRotation, moonlight, sunlight } from '../celestial';

import icon from '../../../../assets/techniques/celestial/sunStrike.png';
import { createPowerUpgradeMap } from '../../mastery/createUpgradeMap';

export const sunStrike: Technique = {
  name: 'Sun Strike',
  icon: icon,
  type: 'celestial',
  realm: 'bodyForging',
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
        value: 1.35,
        stat: 'power',
        upgradeKey: 'power',
      },
    },
    {
      kind: 'buffSelf',
      buff: sunlight,
      amount: {
        value: 1,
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
