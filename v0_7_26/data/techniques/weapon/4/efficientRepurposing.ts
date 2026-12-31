import { Technique } from '../../../../types/technique';
import { metalShard } from '../weapon';

import icon from '../../../../assets/techniques/weapon/efficientRepurposing.png';
import { createStacksUpgradeMap } from '../../mastery/createUpgradeMap';

export const efficientRepurposing: Technique = {
  vfxPriority: 'featured',
  name: 'Efficient Repurposing',
  icon: icon,
  type: 'weapon',
  realm: 'coreFormation',
  costs: [
    {
      buff: metalShard,
      amount: 5,
    },
  ],
  effects: [
    {
      kind: 'buffSelf',
      buff: {
        name: 'Efficient Repurposing',
        icon: icon,
        canStack: true,
        stats: undefined,
        beforeTechniqueEffects: [
          {
            kind: 'buffSelf',
            buff: metalShard,
            amount: {
              value: 1,
              stat: undefined,
            },
          },
        ],
        onRoundEffects: [
          {
            kind: 'add',
            amount: {
              value: -1,
              stat: undefined,
            },
          },
        ],
        stacks: 1,
      },
      amount: {
        value: 3,
        stat: undefined,
        upgradeKey: 'stacks',
      },
    },
  ],
  upgradeMasteries: {
    stacks: createStacksUpgradeMap('stacks', 'empowered', 'Efficient Repurposing', 1),
  },
};
