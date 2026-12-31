import { Technique } from '../../../../types/technique';
import { moonlight, sunlight, celestialRotation, moonScorched } from '../celestial';

import icon from '../../../../assets/techniques/celestial/lunarChill.png';
import {
  createPowerUpgradeMap,
  createStacksInflictedUpgradeMap,
} from '../../mastery/createUpgradeMap';

export const lunarChill: Technique = {
  name: 'Lunar Chill',
  icon: icon,
  type: 'celestial',
  realm: 'qiCondensation',
  requirements: [
    {
      buff: moonlight,
      amount: 1,
    },
  ],
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 1.15,
        stat: 'power',
        upgradeKey: 'power',
      },
    },
    {
      kind: 'buffTarget',
      buff: moonScorched,
      amount: {
        value: 3,
        stat: undefined,
        upgradeKey: 'stacks',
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
    stacks: createStacksInflictedUpgradeMap('stacks', 'empowered', moonScorched.name, 1),
  },
};
