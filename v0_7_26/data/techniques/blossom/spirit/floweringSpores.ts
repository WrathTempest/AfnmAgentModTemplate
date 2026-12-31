import { Technique } from '../../../../types';
import { createStacksUpgradeMap } from '../../mastery/createUpgradeMap';
import { fragrantBlossom } from '../blossom';

import icon from '../../../../assets/techniques/blossom/floweringSpores.png';

export const floweringSpores: Technique = {
  name: 'Flowering Spores',
  icon: icon,
  type: 'blossom',
  realm: 'pillarCreation',
  dropletCost: 2,
  maxInstances: 1,
  effects: [
    {
      kind: 'buffSelf',
      buff: {
        name: 'Flowering Spores',
        icon: icon,
        type: 'blossom',
        canStack: false,
        stats: undefined,
        afterTechniqueEffects: [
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
        stacks: 1,
      },
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  upgradeMasteries: {
    fragrant: createStacksUpgradeMap('fragrant', 'incandescent', fragrantBlossom.name, 1),
  },
};
