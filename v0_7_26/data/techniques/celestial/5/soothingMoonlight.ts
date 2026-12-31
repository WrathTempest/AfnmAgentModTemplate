import { Technique } from '../../../../types';
import { createPowerUpgradeMap } from '../../mastery/createUpgradeMap';
import { moonlight } from '../celestial';

import icon from '../../../../assets/techniques/celestial/soothingMoonlight.png';

export const soothingMoonlight: Technique = {
  name: 'Soothing Moonlight',
  icon: icon,
  type: 'celestial',
  realm: 'pillarCreation',
  maxInstances: 1,
  requirements: [
    {
      buff: moonlight,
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
      kind: 'buffSelf',
      buff: moonlight,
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
