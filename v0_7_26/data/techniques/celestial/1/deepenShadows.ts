import { Technique } from '../../../../types/technique';
import { moonlight } from '../celestial';

import icon from '../../../../assets/techniques/celestial/deepenShadow.png';
import { createPowerUpgradeMap, createStacksUpgradeMap } from '../../mastery/createUpgradeMap';

export const deepenShadows: Technique = {
  name: 'Deepen Shadows',
  icon: icon,
  type: 'celestial',
  realm: 'bodyForging',
  maxInstances: 1,
  requirements: [
    {
      buff: moonlight,
      amount: 1,
    },
  ],
  effects: [
    {
      kind: 'buffSelf',
      buff: moonlight,
      amount: {
        value: 1,
        stat: undefined,
        upgradeKey: 'stacks',
      },
    },
    {
      kind: 'damage',
      amount: {
        value: 0.75,
        stat: 'power',
        upgradeKey: 'power',
      },
    },
  ],
  upgradeMasteries: {
    basePower: createPowerUpgradeMap('power', 'empowered'),
    stacks: createStacksUpgradeMap('stacks', 'empowered', moonlight.name, 1),
  },
};
