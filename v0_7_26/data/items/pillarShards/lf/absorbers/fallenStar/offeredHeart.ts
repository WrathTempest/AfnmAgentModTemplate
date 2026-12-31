import { PillarShardItem } from '../../../../../../types/item';
import { cursedRewardRoom } from '../../../../../soulShardDelve/roomDefs/cursedRewardRoom';
import { essencePoolMap } from '../../../../../soulShardDelve/rewardPools/essencePools';

import icon from '../../../../../../assets/item/pillarShard/OfferedHeart.png';

export const offeredHeart: PillarShardItem = {
  kind: 'pillar_shard',
  delveRoomConfig: cursedRewardRoom(essencePoolMap.devotion.id),
  inputs: {
    bottom: 5,
  },
  name: 'Offered Heart',
  description:
    'Forming life requires more than just strength. That is the mistake many make, focusing purely on its ability to fight back the firmament. No, more is needed to allow a new race to thrive. Compassion, kindness, community. Without these things, the new life is cursed to a base life of individualism and violence, and will never reach its true potential.',
  icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'lifeFlourishing',
};
