import { Technique } from '../../../../types/technique';
import { celestialRotation, moonlight, sunlight } from '../celestial';

import icon from '../../../../assets/techniques/celestial/middayRejuvenation.png';
import { createPowerUpgradeMap } from '../../mastery/createUpgradeMap';

export const middayRejuvenation: Technique = {
  name: 'Midday Rejuvenation',
  icon: icon,
  type: 'celestial',
  realm: 'meridianOpening',
  requirements: [
    {
      buff: sunlight,
      amount: 1,
    },
  ],
  effects: [
    {
      kind: 'heal',
      amount: {
        value: 0.7,
        stat: 'power',
        upgradeKey: 'power',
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
