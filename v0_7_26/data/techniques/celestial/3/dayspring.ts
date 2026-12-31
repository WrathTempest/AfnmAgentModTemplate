import { Technique } from '../../../../types/technique';
import { sunlight } from '../celestial';

import icon from '../../../../assets/techniques/celestial/dayspring.png';
import { createPowerUpgradeMap, createStacksUpgradeMap } from '../../mastery/createUpgradeMap';

export const dayspring: Technique = {
  name: 'Dayspring',
  icon: icon,
  type: 'celestial',
  realm: 'qiCondensation',
  stanceRestriction: 'opener',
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
        value: 1.5,
        stat: 'power',
        upgradeKey: 'power',
      },
    },
    {
      kind: 'buffSelf',
      buff: sunlight,
      amount: {
        value: 2,
        stat: undefined,
        upgradeKey: 'stacks',
      },
    },
  ],
  upgradeMasteries: {
    basePower: createPowerUpgradeMap('power', 'empowered'),
    stacks: createStacksUpgradeMap('stacks', 'empowered', sunlight.name, 1),
  },
};
