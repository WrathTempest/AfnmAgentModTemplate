import { Technique } from '../../../../types/technique';
import { fragrantBlossom, radiantBlossom } from '../blossom';

import icon from '../../../../assets/techniques/blossom/radiantBlossom.png';
import { createStacksUpgradeMap } from '../../mastery/createUpgradeMap';

export const radiantRose: Technique = {
  name: 'Radiant Rose',
  icon: icon,
  type: 'blossom',
  realm: 'meridianOpening',
  effects: [
    {
      kind: 'buffSelf',
      buff: radiantBlossom,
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
    razor: createStacksUpgradeMap('razor', 'empowered', radiantBlossom.name, 2),
    fragrant: createStacksUpgradeMap('fragrant', 'empowered', fragrantBlossom.name, 2),
  },
};
