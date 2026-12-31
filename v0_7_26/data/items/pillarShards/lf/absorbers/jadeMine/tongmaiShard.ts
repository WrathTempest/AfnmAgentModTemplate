import { PillarShardItem } from '../../../../../../types/item';
import { swarmRoom } from '../../../../../soulShardDelve/roomDefs/swarmRoom';
import { CHANNELLING_SHARD_POOL_ID } from '../../../../../soulShardDelve/rewardPools/shardPoolIds';

import icon from '../../../../../../assets/item/pillarShard/TongmaiShard.png';

export const tongmaiShard: PillarShardItem = {
  kind: 'pillar_shard',
  delveRoomConfig: swarmRoom(CHANNELLING_SHARD_POOL_ID),
  inputs: {
    bottom: 4,
  },
  name: 'Tongmai Shard',
  description:
    'It is strange, that shards are found in the depths of the Yu Mai mine and no where else in the world. Why is it only here that it is possible to extract the soul-attuned fragments that allow pushing higher in the realms? What makes this place of all places so special? And is the deadly bloom related?',
  icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'lifeFlourishing',
};
