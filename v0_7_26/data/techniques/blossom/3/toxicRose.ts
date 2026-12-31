import { Technique } from '../../../../types';
import { createStacksUpgradeMap } from '../../mastery/createUpgradeMap';
import { toxicBlossom, fragrantBlossom } from '../blossom';

import icon from '../../../../assets/techniques/blossom/toxicBlossom.png';

export const toxicRose: Technique = {
  name: 'Toxic Rose',
  icon: icon,
  type: 'blossom',
  realm: 'qiCondensation',
  effects: [
    {
      kind: 'buffSelf',
      buff: toxicBlossom,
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
    stacks: createStacksUpgradeMap('stacks', 'empowered', toxicBlossom.name, 2),
    fragrant: createStacksUpgradeMap('fragrant', 'empowered', fragrantBlossom.name, 2),
  },
};
