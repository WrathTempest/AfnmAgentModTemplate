import { PillarShardItem } from '../../../../../../types/item';
import { penaltyRoom } from '../../../../../soulShardDelve/roomDefs/penaltyRoom';
import { essencePoolMap } from '../../../../../soulShardDelve/rewardPools/essencePools';

import icon from '../../../../../../assets/item/pillarShard/EclipseMark.png';

export const eclipseMark: PillarShardItem = {
  kind: 'pillar_shard',
  delveRoomConfig: penaltyRoom(essencePoolMap.scar.id),
  inputs: {
    bottom: 5,
  },
  name: 'Eclipse Mark',
  description:
    'There is a strange link between the shards pulled from fallen stars and those pulled from a shattered soul. Though each are twisted in their own way, they both share a common form. So, how do they come to fall from the heavens?',
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'lifeFlourishing',
};
