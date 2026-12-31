import { PillarShardItem } from '../../../../../../types/item';
import { hordeRoom } from '../../../../../soulShardDelve/roomDefs/hordeRoom';
import { CHANNELLING_SHARD_POOL_ID } from '../../../../../soulShardDelve/rewardPools/shardPoolIds';

import icon from '../../../../../../assets/item/pillarShard/YinluShard.png';

export const yinluShard: PillarShardItem = {
  kind: 'pillar_shard',
  delveRoomConfig: hordeRoom(CHANNELLING_SHARD_POOL_ID),
  inputs: {
    bottom: 4,
  },
  name: 'Yinlu Shard',
  description:
    'It is truely fascinating how some shards, such as the Yinlu, possess the ability to give a delver access to more qither-attuned shards than are possible to extract from the natural world. Where they pull these from is unknown, but it is theorized that they are tapping into a deeper layer of reality, and tearing out fragments for the delver to use. What the consequences of such an action are is unknown, but it is likely not without risk.',
  icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'lifeFlourishing',
};
