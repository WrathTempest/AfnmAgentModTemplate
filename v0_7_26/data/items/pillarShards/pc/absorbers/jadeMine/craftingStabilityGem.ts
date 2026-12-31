import { PillarShardItem } from '../../../../../../types';
import { crystallineShellPool } from '../../../../../soulShardDelve/rewardPools/soulShardMaterialPools';
import { directRewardRoom } from '../../../../../soulShardDelve/roomDefs/directRewardRoom';
import iconAsset from '../../../../../../assets/item/pillarShard/GoldenTear.png';

export const craftingStabilityGem: PillarShardItem = {
  kind: 'pillar_shard',
  tooltip: `Grants one of the following effects during crafting:
    <br/>
    <ul>
    <li>The first <num>3</num> times you drop under <num>10</num> stability, gain <num>10</num> stability.</li>
    <li>When the craft is over <num>500%</num> completed, gain <num>5</num> <name>Max Stability</name>.</li>
    <li>Gain <num>1</num> stability after each action if the craft is over <num>500%</num> perfected.</li>
    <li>Your stability actions restore an extra <num>2</num> stability.</li>
    </ul>
    The effect can be chosen when it is placed.`,
  inputs: {
    bottom: 6,
  },
  delveRoomConfig: directRewardRoom(crystallineShellPool.id),
  name: 'Golden Tear',
  variants: [
    {
      title: 'Stability Rescue',
      icon: iconAsset,
      craftingBuffs: [
        {
          buff: {
            name: 'Golden Stability Rescue',
            icon: iconAsset,
            canStack: false,
            stats: {},
            stacks: 3,
            tooltip:
              'The first <num>3</num> times you drop under <num>10</num> stability, gain <num>10</num> stability.',
            effects: [
              {
                kind: 'addStack',
                condition: {
                  kind: 'condition',
                  condition: 'stability < 10',
                },
                stacks: {
                  value: -1,
                  stat: undefined,
                },
              },
              {
                kind: 'stability',
                condition: {
                  kind: 'condition',
                  condition: 'stability < 10',
                },
                amount: {
                  value: 10,
                  stat: undefined,
                },
              },
            ],
            displayLocation: 'none',
          },
          buffStacks: {
            value: 3,
            stat: undefined,
          },
        },
      ],
    },
    {
      title: 'Max Stability',
      icon: iconAsset,
      craftingBuffs: [
        {
          buff: {
            name: 'Golden Max Stability',
            icon: iconAsset,
            canStack: false,
            stats: {},
            stacks: 1,
            tooltip:
              'When the craft is over <num>500%</num> completed, gain <num>5</num> <name>Max Stability</name>.',
            effects: [
              {
                kind: 'maxStability',
                condition: {
                  kind: 'condition',
                  condition: 'floor(completionPercentage / 100) >= 5',
                },
                amount: {
                  value: 5,
                  stat: undefined,
                },
              },
              {
                kind: 'negate',
                condition: {
                  kind: 'condition',
                  condition: 'floor(completionPercentage / 100) >= 5',
                },
              },
            ],
            displayLocation: 'none',
          },
          buffStacks: {
            value: 1,
            stat: undefined,
          },
        },
      ],
    },
    {
      title: 'Stability Regeneration',
      icon: iconAsset,
      craftingBuffs: [
        {
          buff: {
            name: 'Golden Stability Regeneration',
            icon: iconAsset,
            canStack: false,
            stats: {},
            stacks: 1,
            tooltip:
              'Gain <num>1</num> stability after each action if the craft is over <num>500%</num> perfected.',
            effects: [
              {
                kind: 'stability',
                condition: {
                  kind: 'condition',
                  condition: 'floor(perfectionPercentage / 100) >= 5',
                },
                amount: {
                  value: 1,
                  stat: undefined,
                },
              },
            ],
            displayLocation: 'none',
          },
          buffStacks: {
            value: 1,
            stat: undefined,
          },
        },
      ],
    },
    {
      title: 'Stability Boost',
      icon: iconAsset,
      craftingBuffs: [
        {
          buff: {
            name: 'Golden Stability Boost',
            icon: iconAsset,
            canStack: false,
            stats: {},
            stacks: 1,
            tooltip: 'Your stability actions restore an extra <num>2</num> stability.',
            effects: [],
            onStabilize: [
              {
                kind: 'stability',
                amount: {
                  value: 2,
                  stat: undefined,
                },
              },
            ],
            displayLocation: 'none',
          },
          buffStacks: {
            value: 1,
            stat: undefined,
          },
        },
      ],
    },
  ],
  stability: -50,
  maxInstances: 1,
  description:
    'Crafting a new destiny. That is the goal of every cultivator, to some extent. Whether it is passing the confines of mortality through overcoming death, to forging a legacy that outlives them, to more metaphysical means to produce a new reality. Every cultivator walks their own path, but the destination is the same. Becoming more than their limited mundane shell.',
  icon: iconAsset,
  stacks: 1,
  rarity: 'transcendent',
  realm: 'pillarCreation',
};
