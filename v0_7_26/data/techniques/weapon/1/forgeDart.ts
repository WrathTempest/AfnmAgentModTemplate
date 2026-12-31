import { Technique } from '../../../../types/technique';
import { metalFragment, metalShard } from '../weapon';
import { flag } from '../../../../util/flag';

import icon from '../../../../assets/techniques/weapon/forgeDart.png';
import { createPowerUpgradeMap } from '../../mastery/createUpgradeMap';

// Capture the original Metal Shard count at technique start so that the
// consume, damage and fragment effects all scale with the same number (the
// stacks paid for), rather than the post-consume/post-merge current count.
const originalMetalShards = `original_${flag(metalShard.name)}`;

export const forgeDart: Technique = {
  vfxPriority: 'featured',
  name: 'Dart Spray',
  icon: icon,
  type: 'weapon',
  realm: 'bodyForging',
  tooltip:
    'Consume up to <num>30</num> stacks of <name>Metal Shard</name> and deal {damage.amount} damage per stack consumed. Then, gain <num>1/3</num> of the stacks consumed as <name>Metal Fragments</name>.',
  effects: [
    {
      kind: 'consumeSelf',
      buff: metalShard,
      amount: {
        value: 1,
        stat: undefined,
        scaling: originalMetalShards,
        max: {
          value: 30,
          stat: undefined,
        },
      },
    },
    {
      kind: 'damage',
      amount: {
        value: 0.36,
        stat: 'power',
        upgradeKey: 'power',
        scaling: originalMetalShards,
        scalingMax: {
          value: 30,
          stat: undefined,
        },
      },
    },
    {
      kind: 'buffSelf',
      buff: metalFragment,
      amount: {
        value: 0.3,
        stat: undefined,
        scaling: originalMetalShards,
        max: {
          value: 10,
          stat: undefined,
        },
      },
    },
  ],
  upgradeMasteries: {
    basePower: createPowerUpgradeMap('power', 'empowered'),
  },
};
