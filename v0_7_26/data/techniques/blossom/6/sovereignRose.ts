import { Technique } from '../../../../types';
import { createStacksUpgradeMap } from '../../mastery/createUpgradeMap';
import { sovereignBlossom, fragrantBlossom } from '../blossom';

export const sovereignRose: Technique = {
  name: 'Sovereign Rose',
  icon: sovereignBlossom.icon,
  type: 'blossom',
  realm: 'lifeFlourishing',
  effects: [
    {
      kind: 'buffSelf',
      buff: sovereignBlossom,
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
    stacks: createStacksUpgradeMap('stacks', 'empowered', sovereignBlossom.name, 2),
    fragrant: createStacksUpgradeMap('fragrant', 'empowered', fragrantBlossom.name, 2),
  },
};
