import { PillarShardItem } from '../../../../../../types/item';
import { swarmRoom } from '../../../../../soulShardDelve/roomDefs/swarmRoom';
import { essencePoolMap } from '../../../../../soulShardDelve/rewardPools/essencePools';

import icon from '../../../../../../assets/item/pillarShard/MaoshengShard.png';

export const maoshengShard: PillarShardItem = {
  kind: 'pillar_shard',
  delveRoomConfig: swarmRoom(essencePoolMap.growth.id),
  inputs: {
    bottom: 4,
  },
  name: 'Maosheng Shard',
  description:
    'Mining shards from the Yu Mai mine is a deadly affair. The bloom is ever present and almost impossible to avoid, so few can withstand the depths for long. Yet, there are always more willing to brave the depths for the promise of rewards that can make their name in the world.',
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'lifeFlourishing',
};
