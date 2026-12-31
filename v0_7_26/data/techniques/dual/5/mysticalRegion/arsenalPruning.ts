import { Technique } from '../../../../../types';
import { razorBlossom } from '../../../blossom/blossom';
import { dancingWeaponFlag, metalShard } from '../../../weapon/weapon';

import icon from '../../../../../assets/techniques/dual/arsenalPruning.png';
import { createStacksUpgradeMap } from '../../../mastery/createUpgradeMap';

export const arsenalPruning: Technique = {
  name: 'Arsenal Pruning',
  icon: icon,
  type: ['weapon', 'blossom'],
  realm: 'pillarCreation',
  costs: [
    {
      buff: metalShard,
      amount: 2,
    },
  ],
  effects: [
    {
      kind: 'buffSelf',
      buff: razorBlossom,
      amount: {
        value: 2,
        stat: undefined,
        scaling: dancingWeaponFlag,
        upgradeKey: 'stacks',
      },
    },
  ],
  upgradeMasteries: {
    stacks: createStacksUpgradeMap('stacks', 'incandescent', razorBlossom.name, 1),
  },
};
