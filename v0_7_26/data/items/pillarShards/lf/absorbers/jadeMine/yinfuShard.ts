import { PillarShardItem } from '../../../../../../types/item';
import { blessingSelectRoom } from '../../../../../soulShardDelve/roomDefs/blessingSelectRoom';

import icon from '../../../../../../assets/item/pillarShard/YinfuShard.png';

export const yinfuShard: PillarShardItem = {
  kind: 'pillar_shard',
  delveRoomConfig: blessingSelectRoom(),
  inputs: {
    bottom: 4,
  },
  name: 'Yinfu Shard',
  description:
    'The Yinfu is a rare and powerful shard, known for its ability to harmonize the flow of qither within a delve. It is said that those who possess the Yinfu can achieve a level of control over the qither that is unmatched, allowing for precise and efficient extraction of resources.',
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'lifeFlourishing',
};
