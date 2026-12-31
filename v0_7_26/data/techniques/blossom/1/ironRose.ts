import { Technique } from '../../../../types/technique';
import { fragrantBlossom, ironBlossom } from '../blossom';

import icon from '../../../../assets/techniques/blossom/ironBlossom.png';
import { createStacksUpgradeMap } from '../../mastery/createUpgradeMap';

export const ironRose: Technique = {
  name: 'Iron Rose',
  icon: icon,
  type: 'blossom',
  realm: 'bodyForging',
  effects: [
    {
      kind: 'buffSelf',
      buff: ironBlossom,
      amount: {
        value: 3,
        stat: undefined,
        upgradeKey: 'iron',
      },
    },
    {
      kind: 'buffSelf',
      buff: fragrantBlossom,
      amount: {
        value: 3,
        stat: undefined,
        upgradeKey: 'fragrant',
      },
    },
  ],
  upgradeMasteries: {
    iron: createStacksUpgradeMap('iron', 'empowered', ironBlossom.name, 2),
    fragrant: createStacksUpgradeMap('fragrant', 'empowered', fragrantBlossom.name, 2),
  },
};
