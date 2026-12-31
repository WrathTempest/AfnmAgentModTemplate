import { Technique } from '../../../../types';
import { createCostUpgradeMap } from '../../mastery/createUpgradeMap';
import { magnetizedMetal, metalShard } from '../weapon';

import icon from '../../../../assets/techniques/weapon/MagneticAlignment.png';

export const magneticAlignment: Technique = {
  vfxPriority: 'featured',
  name: 'Magnetic Alignment',
  icon: icon,
  type: 'weapon',
  realm: 'lifeFlourishing',
  maxInstances: 1,
  costs: [
    {
      buff: metalShard,
      amount: 20,
      upgradeKey: `shardCost`,
    },
  ],
  effects: [
    {
      kind: 'buffSelf',
      buff: {
        name: 'Magnetic Alignment',
        icon: icon,
        canStack: true,
        stats: undefined,
        onRoundStartEffects: [
          {
            kind: 'buffSelf',
            buff: magnetizedMetal,
            amount: {
              value: 1,
              stat: undefined,
              scaling: 'stacks',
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
    shardCost: createCostUpgradeMap('shardCost', 'empowered', metalShard.name, -5),
  },
};
