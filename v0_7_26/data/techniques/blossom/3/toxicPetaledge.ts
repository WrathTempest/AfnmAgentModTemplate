import { Technique } from '../../../../types/technique';
import { razorBlossom, toxicBlossom } from '../blossom';

import icon from '../../../../assets/techniques/blossom/toxicPetaledge.png';
import { createStacksUpgradeMap } from '../../mastery/createUpgradeMap';

export const toxicPetaledge: Technique = {
  name: 'Toxic Petaledge',
  icon: icon,
  type: 'blossom',
  realm: 'qiCondensation',
  stanceRestriction: 'finisher',
  effects: [
    {
      kind: 'convertSelf',
      source: razorBlossom,
      target: toxicBlossom,
      amount: {
        value: 1,
        stat: undefined,
        scaling: razorBlossom.name,
      },
    },
    {
      kind: 'buffSelf',
      buff: toxicBlossom,
      amount: {
        value: 3,
        stat: undefined,
        upgradeKey: 'stacks',
      },
    },
  ],
  upgradeMasteries: {
    stacks: createStacksUpgradeMap('stacks', 'incandescent', toxicBlossom.name, 2),
  },
};
