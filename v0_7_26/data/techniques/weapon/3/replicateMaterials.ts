import { Technique } from '../../../../types/technique';
import { metalShard } from '../weapon';

import icon from '../../../../assets/techniques/weapon/replicateMaterials.png';
import { createMaxIncreaseUpgradeMap } from '../../mastery/createUpgradeMap';

export const replicateMaterials: Technique = {
  name: 'Replicate Materials',
  icon: icon,
  type: 'weapon',
  realm: 'qiCondensation',
  maxInstances: 1,
  tooltip: 'Double your {[0].buff} (Maximum gain of {[0].max}).',
  effects: [
    {
      kind: 'buffSelf',
      buff: metalShard,
      amount: {
        value: 1,
        stat: undefined,
        scaling: metalShard.name,
        max: {
          value: 8,
          stat: undefined,
          upgradeKey: 'maxStacks',
        },
      },
    },
  ],
  upgradeMasteries: {
    maxStacks: createMaxIncreaseUpgradeMap('maxStacks', 'empowered', metalShard.name, 4),
  },
};
