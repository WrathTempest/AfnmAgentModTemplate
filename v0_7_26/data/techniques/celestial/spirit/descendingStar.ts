import { Technique } from '../../../../types';
import { createPowerUpgradeMap } from '../../mastery/createUpgradeMap';
import { celestialRotation, moonlight, sunlight } from '../celestial';

import icon from '../../../../assets/techniques/celestial/descendingStar.png';

export const descendingStar: Technique = {
  name: 'Descending Star',
  icon: icon,
  type: 'celestial',
  realm: 'pillarCreation',
  dropletCost: 1,
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.3,
        stat: 'power',
        scaling: sunlight.name,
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
