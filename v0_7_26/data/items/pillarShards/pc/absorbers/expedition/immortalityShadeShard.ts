import { PillarShardItem } from '../../../../../../types';
import { crystallineShellPool } from '../../../../../soulShardDelve/rewardPools/soulShardMaterialPools';
import iconAsset from '../../../../../../assets/item/pillarShard/ImmortalityShadeShard.png';

import { penaltyRoom } from '../../../../../soulShardDelve/roomDefs/penaltyRoom';

export const immortalityShadeShard: PillarShardItem = {
  kind: 'pillar_shard',
  tooltip: `Grants one of the following effects during combat:
    <br/>
    <ul>
    <li>When your health is full, gain <num>+50%</num> <name>Damage Resistance</name></li>
    <li>When your health is under <num>30%</num>, gain <num>+60%</num> <name>Damage Resistance</name></li>
    <li>Gain <num>+10%</num> <name>Damage Resistance</name></li>
    </ul>
    The effect can be chosen when it is placed.`,
  inputs: {
    bottom: 6,
  },
  delveRoomConfig: penaltyRoom(crystallineShellPool.id),
  name: 'Immortality Shade Shard',
  variants: [
    {
      title: 'Full Health',
      icon: iconAsset,
      combatBuffs: [
        {
          buff: {
            name: 'Immortality at Full Health',
            icon: iconAsset,
            canStack: false,
            statsTooltip: 'Damage Resistance: <num>+50%</num> when your health is full.',
            stats: {
              dr: {
                value: 50,
                stat: undefined,
                eqn: 'hp == maxhp',
              },
            },
            stacks: 1,
          },
          buffStacks: {
            value: 1,
            stat: undefined,
          },
        },
      ],
    },
    {
      title: 'Low Health',
      icon: iconAsset,
      combatBuffs: [
        {
          buff: {
            name: 'Immortality at Low Health',
            icon: iconAsset,
            canStack: false,
            statsTooltip:
              'Damage Resistance: <num>+60%</num> when your health is under <num>30%</num>.',
            stats: {
              dr: {
                value: 60,
                stat: undefined,
                eqn: 'hp < maxhp * 0.3',
              },
            },
            stacks: 1,
          },
          buffStacks: {
            value: 1,
            stat: undefined,
          },
        },
      ],
    },
    {
      title: 'All Health',
      icon: iconAsset,
      combatBuffs: [
        {
          buff: {
            name: 'Immortality at All Health',
            icon: iconAsset,
            canStack: false,
            stats: {
              dr: {
                value: 10,
                stat: undefined,
              },
            },
            stacks: 1,
          },
          buffStacks: {
            value: 1,
            stat: undefined,
          },
        },
      ],
    },
  ],
  stability: -40,
  maxInstances: 1,
  description:
    'The internals of the Tai Kong realm are strange. Fragmented gardens, ruins, formations, and treasures. Clearly man-made, but also with no clear origin or lineage. Who made these fantastical places, and where did they go? Why are they now abandonded, fragmented and filled with maddened beasts? These are the mysteries that drive the explorers of the realm.',
  icon: iconAsset,
  stacks: 1,
  rarity: 'transcendent',
  realm: 'pillarCreation',
};
