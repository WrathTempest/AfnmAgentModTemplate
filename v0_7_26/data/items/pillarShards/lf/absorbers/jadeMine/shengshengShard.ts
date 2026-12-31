import { PillarShardItem } from '../../../../../../types/item';
import { directRewardRoom } from '../../../../../soulShardDelve/roomDefs/directRewardRoom';
import { essencePoolMap } from '../../../../../soulShardDelve/rewardPools/essencePools';

import icon from '../../../../../../assets/item/pillarShard/ShengshengShard.png';

export const shengshengShard: PillarShardItem = {
  kind: 'pillar_shard',
  delveRoomConfig: directRewardRoom(essencePoolMap.growth.id),
  inputs: {
    bottom: 4,
  },
  name: 'Shengsheng Shard',
  description:
    'When the Yu Mai mine was first discovered it was devoid of the jade bloom that now infests it. For millenia cultivators mined its depths, extracting thousands upon thousands of shards. Now, however, such an organised exploration is impossible, and only those brave few willing to risk the dangers of the bloom can hope to find shards in the mine.',
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'lifeFlourishing',
};
