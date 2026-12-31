import { Technique } from '../../../../types/technique';
import { sunlight } from '../celestial';

import icon from '../../../../assets/techniques/celestial/intensifyLight.png';
import { createPowerUpgradeMap, createStacksUpgradeMap } from '../../mastery/createUpgradeMap';

export const intensifyLight: Technique = {
  name: 'Intensify Light',
  icon: icon,
  type: 'celestial',
  realm: 'meridianOpening',
  maxInstances: 1,
  requirements: [
    {
      buff: sunlight,
      amount: 1,
    },
  ],
  effects: [
    {
      kind: 'buffSelf',
      buff: sunlight,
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
    stacks: createStacksUpgradeMap('stacks', 'empowered', sunlight.name, 1),
  },
};
