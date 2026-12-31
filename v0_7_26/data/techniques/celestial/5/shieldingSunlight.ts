import { Technique } from '../../../../types';
import { createPowerUpgradeMap } from '../../mastery/createUpgradeMap';
import { sunlight } from '../celestial';

import icon from '../../../../assets/techniques/celestial/shieldingSunlight.png';

export const shieldingSunlight: Technique = {
  name: 'Shielding Sunlight',
  icon: icon,
  type: 'celestial',
  realm: 'pillarCreation',
  maxInstances: 1,
  requirements: [
    {
      buff: sunlight,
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
      kind: 'buffSelf',
      buff: sunlight,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  upgradeMasteries: {
    basePower: createPowerUpgradeMap('power', 'empowered'),
  },
};
