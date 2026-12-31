import { Technique } from '../../../../types/technique';
import { sunlight } from '../celestial';

import icon from '../../../../assets/techniques/celestial/dawnflash.png';
import { createPowerUpgradeMap, createStacksUpgradeMap } from '../../mastery/createUpgradeMap';

export const dawnFlash: Technique = {
  name: 'Dawnflash',
  icon: icon,
  type: 'celestial',
  realm: 'qiCondensation',
  stanceRestriction: 'finisher',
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
        value: 2,
        stat: undefined,
        upgradeKey: 'stacks',
      },
    },
    {
      kind: 'damage',
      amount: {
        value: 1.25,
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
