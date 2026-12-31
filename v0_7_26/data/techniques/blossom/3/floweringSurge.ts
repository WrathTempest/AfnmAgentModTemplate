import { Technique } from '../../../../types/technique';
import { fragrantBlossom, ironBlossom, razorBlossom } from '../blossom';

import icon from '../../../../assets/techniques/blossom/floweringSurge.png';
import { createStacksUpgradeMap } from '../../mastery/createUpgradeMap';

export const floweringSurge: Technique = {
  name: 'Flowering Surge',
  icon: icon,
  type: 'blossom',
  realm: 'qiCondensation',
  stanceRestriction: 'opener',
  effects: [
    {
      kind: 'buffSelf',
      buff: razorBlossom,
      amount: {
        value: 2,
        stat: undefined,
        upgradeKey: 'razor',
      },
    },
    {
      kind: 'buffSelf',
      buff: ironBlossom,
      amount: {
        value: 2,
        stat: undefined,
        upgradeKey: 'iron',
      },
    },
    {
      kind: 'buffSelf',
      buff: fragrantBlossom,
      amount: {
        value: 5,
        stat: undefined,
        upgradeKey: 'fragrant',
      },
    },
  ],
  upgradeMasteries: {
    razor: createStacksUpgradeMap('razor', 'empowered', razorBlossom.name, 1),
    iron: createStacksUpgradeMap('iron', 'empowered', ironBlossom.name, 1),
    fragrant: createStacksUpgradeMap('fragrant', 'empowered', fragrantBlossom.name, 3),
  },
};
