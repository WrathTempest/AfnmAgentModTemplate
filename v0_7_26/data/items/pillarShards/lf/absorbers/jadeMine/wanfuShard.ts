import { PillarShardItem } from '../../../../../../types/item';
import { blessingSelectRoom } from '../../../../../soulShardDelve/roomDefs/blessingSelectRoom';

import icon from '../../../../../../assets/item/pillarShard/WanfuShard.png';

export const wanfuShard: PillarShardItem = {
  kind: 'pillar_shard',
  delveRoomConfig: blessingSelectRoom(),
  inputs: {
    bottom: 3,
  },
  name: 'Wanfu Shard',
  description:
    'Few shards are as sought after as the Wanfu. Whereas most others allow for the formation and extraction of rare resources, this instead empowers the delver to aid them in this task. Without the Wanfu, the risks of pushing too much qither into the formation are greatly increased, making the process significantly more dangerous.',
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'lifeFlourishing',
};
