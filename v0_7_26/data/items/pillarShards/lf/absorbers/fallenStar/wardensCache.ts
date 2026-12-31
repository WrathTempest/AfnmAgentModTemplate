import { PillarShardItem } from '../../../../../../types/item';
import { augmentedEliteRoom } from '../../../../../soulShardDelve/roomDefs/augmentedEliteRoom';
import { ABSORBER_SHARD_POOL_ID } from '../../../../../soulShardDelve/rewardPools/shardPoolIds';

import icon from '../../../../../../assets/item/pillarShard/WardensCache.png';

export const wardensCache: PillarShardItem = {
  kind: 'pillar_shard',
  delveRoomConfig: augmentedEliteRoom(ABSORBER_SHARD_POOL_ID),
  inputs: {
    bottom: 4,
  },
  name: "Warden's Cache",
  description:
    'Pillar shards, and by an extension qither has fascinated researchers for eons. Powerful, esoteric, and seemingly infinite in potential, they are what allows cultivators to become more than their flesh forms. What being or rule of nature governs this is still unknown, but there are ever more mad experiments being conducted to try and find out.',
  icon,
  stacks: 1,
  rarity: 'transcendent',
  realm: 'lifeFlourishing',
};
