import { PillarShardItem } from '../../../../../../types';
import { crystallineShellPool } from '../../../../../soulShardDelve/rewardPools/soulShardMaterialPools';
import { cursedRewardRoom } from '../../../../../soulShardDelve/roomDefs/cursedRewardRoom';
import iconAsset from '../../../../../../assets/item/pillarShard/Qi-FontGem.png';
import { tr } from '../../../../../../util/translation';

export const craftingPoolGem: PillarShardItem = {
  kind: 'pillar_shard',
  tooltip: `Grants one of the following effects during crafting:
    <br/>
    <ul>
    <li>Gain <num>1</num> qi pool after each action.</li>
    <li>For the first <num>5</num> actions of a craft, reduce qi pool costs by <num>50%</num>.</li>
    <li>Gain <num>7</num> qi pool after each <name>support</name> action.</li>
    <li>When you have less than <num>30%</num> qi pool, gain <num>+100%</num> qi control.</li>
    </ul>
    The effect can be chosen when it is placed.`,
  inputs: {
    bottom: 6,
  },
  delveRoomConfig: cursedRewardRoom(crystallineShellPool.id),
  name: 'Qi-Font Gem',
  variants: [
    {
      title: 'Qi Regeneration',
      icon: iconAsset,
      craftingBuffs: [
        {
          buff: {
            name: 'Font of Regeneration',
            icon: iconAsset,
            canStack: false,
            stats: {},
            stacks: 1,
            effects: [
              {
                kind: 'pool',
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
      title: 'Qi Pool Multiplier',
      icon: iconAsset,
      craftingBuffs: [
        {
          buff: {
            name: 'Font of Efficiency',
            icon: iconAsset,
            canStack: false,
            stats: {
              qiCostReduction: {
                value: 50,
                stat: undefined,
              },
            },
            stacks: 5,
            effects: [
              {
                kind: 'addStack',
                stacks: {
                  value: -1,
                  stat: undefined,
                },
              },
            ],
            displayLocation: 'none',
          },
          buffStacks: {
            value: 5,
            stat: undefined,
          },
        },
      ],
    },
    {
      title: 'Support Regeneration',
      icon: iconAsset,
      craftingBuffs: [
        {
          buff: {
            name: 'Font of Support Regeneration',
            icon: iconAsset,
            canStack: false,
            stats: {},
            stacks: 1,
            effects: [],
            onSupport: [
              {
                kind: 'pool',
                amount: {
                  value: 7,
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
      title: 'Control',
      displayName: tr('Qi Control', {}, 'craftingStat'),
      icon: iconAsset,
      craftingBuffs: [
        {
          buff: {
            name: 'Font of Control',
            icon: iconAsset,
            canStack: false,
            statsTooltip: 'Qi Control: <num>+100%</num> when Qi Pool is below <num>30%</num>',
            stats: {
              control: {
                value: 1,
                stat: 'control',
                eqn: 'pool / maxpool < 0.3',
              },
            },
            stacks: 1,
            effects: [],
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
    'Qi comes in many forms. Though at its root it flows from the same heavenly source, once entering Linghe it changes into a myriad of sub-aspects. Most of these are produced through the bodies of living beings, such as cultivators and beasts. Qi, formation energy, crafting pool, droplets, qither, and many more exist. Discovering novel aspects and learning to manipulate them is one of the core pursuits of the researchers of Shen Tian, and the source of their most powerful inventions.',
  icon: iconAsset,
  stacks: 1,
  rarity: 'transcendent',
  realm: 'pillarCreation',
};
