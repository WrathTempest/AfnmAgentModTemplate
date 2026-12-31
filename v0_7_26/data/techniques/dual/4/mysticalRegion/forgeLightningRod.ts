import { Technique } from '../../../../../types';
import { clouds } from '../../../cloud/cloud';
import { metalShard } from '../../../weapon/weapon';

import icon from '../../../../../assets/techniques/dual/lightningRod.png';

export const forgeLightningRod: Technique = {
  name: 'Forge Lightning Rod',
  icon: icon,
  type: ['cloud', 'weapon'],
  maxInstances: 1,
  realm: 'coreFormation',
  effects: [
    {
      kind: 'buffSelf',
      buff: {
        name: 'Lightning Rod',
        icon: icon,
        canStack: false,
        stats: undefined,
        type: 'weapon',
        tooltip: `After each technique consume {consumeSelf.amount} of {consumeSelf.buff} to gain {buffSelf.amount} of {buffSelf.buff}.`,
        condition: {
          kind: 'buff',
          buff: metalShard,
          count: 1,
          mode: 'more',
        },
        beforeTechniqueEffects: [
          {
            kind: 'buffSelf',
            buff: clouds,
            amount: {
              value: 1,
              stat: undefined,
              upgradeKey: 'stacks',
            },
          },
          {
            kind: 'consumeSelf',
            buff: metalShard,
            amount: {
              value: 1,
              stat: undefined,
            },
          },
        ],
        priority: -5,
        stacks: 1,
        combatImage: {
          image: icon,
          position: 'ground',
        },
      },
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};
