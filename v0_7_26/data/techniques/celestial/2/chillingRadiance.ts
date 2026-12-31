import { Technique } from '../../../../types/technique';
import { celestialRotation, moonchill, moonlight, sunlight } from '../celestial';

import icon from '../../../../assets/techniques/celestial/chillingRadiance.png';
import {
  createPowerUpgradeMap,
  createStacksInflictedUpgradeMap,
} from '../../mastery/createUpgradeMap';

export const chillingRadiance: Technique = {
  name: 'Chilling Radiance',
  icon: icon,
  type: 'celestial',
  realm: 'meridianOpening',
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
      buff: moonchill,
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
    stacks: createStacksInflictedUpgradeMap('stacks', 'empowered', moonchill.name, 1),
  },
};
