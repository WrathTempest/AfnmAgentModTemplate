import { PillarShardItem } from '../../../../../../types/item';
import { directRewardRoom } from '../../../../../soulShardDelve/roomDefs/directRewardRoom';
import { essencePoolMap } from '../../../../../soulShardDelve/rewardPools/essencePools';

import icon from '../../../../../../assets/item/pillarShard/QiyuanShard.png';

export const qiyuanShard: PillarShardItem = {
  kind: 'pillar_shard',
  delveRoomConfig: directRewardRoom(essencePoolMap.breath.id),
  inputs: {
    bottom: 4,
  },
  name: 'Qiyuan Shard',
  description:
    'There are three core essences that make the foundation of most of life. The breath that comes first, the growth that develops, and the pulse that drives it all. However, how these manifest into life is unique to each cultivator, and the forms they produce are as myriad as the stars.',
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'lifeFlourishing',
};
