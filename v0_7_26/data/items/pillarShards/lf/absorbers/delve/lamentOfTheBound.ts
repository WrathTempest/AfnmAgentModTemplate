import { PillarShardItem } from '../../../../../../types/item';
import { resurrectRoom } from '../../../../../soulShardDelve/roomDefs/resurrectRoom';
import { essencePoolMap } from '../../../../../soulShardDelve/rewardPools/essencePools';

import icon from '../../../../../../assets/item/pillarShard/LamentoftheBound.png';

export const lamentOfTheBound: PillarShardItem = {
  kind: 'pillar_shard',
  delveRoomConfig: resurrectRoom(essencePoolMap.sorrow.id),
  inputs: {
    bottom: 6,
  },
  name: 'Lament of the Bound',
  description:
    'Life is a confusing thing. It is more than mere animation, as that is the domain of base forms such as techniques and puppets. No, life is the ability to grow, to think, to change. And more, it is the ability to make these decisions without the need for a guiding hand. It is the ability to be free.',
  icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'lifeFlourishing',
};
