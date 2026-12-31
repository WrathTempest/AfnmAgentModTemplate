import { Technique } from '../../../../types';
import { createStacksUpgradeMap } from '../../mastery/createUpgradeMap';
import { witheringBlossom, fragrantBlossom } from '../blossom';

import icon from '../../../../assets/techniques/blossom/witheringBlossom.png';

export const witheringRose: Technique = {
  name: 'Withering Rose',
  icon: icon,
  type: 'blossom',
  realm: 'pillarCreation',
  effects: [
    {
      kind: 'buffSelf',
      buff: witheringBlossom,
      amount: {
        value: 3,
        stat: undefined,
        upgradeKey: 'stacks',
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
    stacks: createStacksUpgradeMap('stacks', 'empowered', witheringBlossom.name, 2),
    fragrant: createStacksUpgradeMap('fragrant', 'empowered', fragrantBlossom.name, 2),
  },
};
