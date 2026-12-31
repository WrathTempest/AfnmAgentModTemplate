import { PillarShardItem } from '../../../../../../types';
import { soulVisceraPool } from '../../../../../soulShardDelve/rewardPools/soulShardMaterialPools';

import critIcon from '../../../../../../assets/item/pillarShard/PinpointBrutalityGem.png';

import { penaltyRoom } from '../../../../../soulShardDelve/roomDefs/penaltyRoom';

export const pinpointBrutalityGem: PillarShardItem = {
  kind: 'pillar_shard',
  tooltip:
    'Grants <num>+20%</num> <name>Overcrit</name> but reduces <name>Critical Chance</name> by <num>50%</num> in combat.',
  inputs: {
    bottom: 5,
  },
  delveRoomConfig: penaltyRoom(soulVisceraPool.id),
  name: 'Pinpoint Brutality Gem',
  variants: [
    {
      title: '',
      icon: critIcon,
      combatBuffs: [
        {
          buff: {
            name: 'Pinpoint Brutality',
            icon: critIcon,
            canStack: false,
            stats: {
              critchance: {
                value: -50,
                stat: undefined,
              },
              overcrit: {
                value: 20,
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
  stability: -20,
  maxInstances: 1,
  description:
    'It is the call of qither that brings delvers to every corner of the world, striving for the infinitesimal chance to find a source of the energy required to reach the next realm. Almost none ever manage to complete this desperate hunt, meaning the greatest bottleneck the world knows is the threshold of Life Flourishing. So long do people sit at this edge, in fact, that they form a closer bond with their peers than to any house or sect.',
  icon: critIcon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'pillarCreation',
};
