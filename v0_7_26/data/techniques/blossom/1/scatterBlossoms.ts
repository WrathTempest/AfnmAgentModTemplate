import { Technique } from '../../../../types/technique';
import { fragrantBlossom } from '../blossom';

import icon from '../../../../assets/techniques/blossom/scatterBlossom.png';
import { createStacksUpgradeMap } from '../../mastery/createUpgradeMap';

export const scatterBlossoms: Technique = {
  name: 'Scatter Blossoms',
  icon: icon,
  type: 'blossom',
  realm: 'bodyForging',
  effects: [
    {
      kind: 'buffSelf',
      buff: fragrantBlossom,
      amount: {
        value: 6,
        stat: undefined,
        upgradeKey: 'fragrant',
      },
    },
  ],
  upgradeMasteries: {
    fragrant: createStacksUpgradeMap('fragrant', 'empowered', fragrantBlossom.name, 3),
  },
};
