import { Technique } from '../../../../types/technique';
import { fragrantBlossom, razorBlossom } from '../blossom';

import icon from '../../../../assets/techniques/blossom/razorBlossom.png';
import { createStacksUpgradeMap } from '../../mastery/createUpgradeMap';

export const razorRose: Technique = {
  name: 'Razor Rose',
  icon: icon,
  type: 'blossom',
  realm: 'bodyForging',
  effects: [
    {
      kind: 'buffSelf',
      buff: razorBlossom,
      amount: {
        value: 3,
        stat: undefined,
        upgradeKey: 'razor',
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
    razor: createStacksUpgradeMap('razor', 'empowered', razorBlossom.name, 2),
    fragrant: createStacksUpgradeMap('fragrant', 'empowered', fragrantBlossom.name, 2),
  },
};
