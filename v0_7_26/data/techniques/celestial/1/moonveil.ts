import { Technique } from '../../../../types/technique';
import { celestialRotation, moonlight, sunlight } from '../celestial';

import icon from '../../../../assets/techniques/celestial/moonveil.png';
import { createPowerUpgradeMap } from '../../mastery/createUpgradeMap';

export const moonveil: Technique = {
  name: 'Moonveil',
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
      kind: 'barrier',
      amount: {
        value: 1.25,
        stat: 'power',
        upgradeKey: 'power',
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
