import { Technique } from '../../../../types/technique';
import { fragrantBlossom } from '../blossom';

import icon from '../../../../assets/techniques/blossom/fragrantMultiplication.png';
import { createMaxIncreaseUpgradeMap } from '../../mastery/createUpgradeMap';

export const fragrantMultiplication: Technique = {
  name: 'Fragrant Multiplication',
  icon: icon,
  type: 'blossom',
  realm: 'meridianOpening',
  maxInstances: 1,
  tooltip: 'Double your {buff} (Maximum gain of {max}).',
  effects: [
    {
      kind: 'buffSelf',
      buff: fragrantBlossom,
      amount: {
        value: 1,
        stat: undefined,
        scaling: fragrantBlossom.name,
        max: {
          value: 10,
          stat: undefined,
          upgradeKey: 'maxStacks',
        },
      },
    },
  ],
  upgradeMasteries: {
    maxStacks: createMaxIncreaseUpgradeMap('maxStacks', 'empowered', fragrantBlossom.name, 5),
  },
};
