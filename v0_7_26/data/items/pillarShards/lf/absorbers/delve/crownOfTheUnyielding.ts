import { PillarShardItem } from '../../../../../../types/item';
import { dualRoom } from '../../../../../soulShardDelve/roomDefs/dualRoom';
import { essencePoolMap } from '../../../../../soulShardDelve/rewardPools/essencePools';

import icon from '../../../../../../assets/item/pillarShard/CrownoftheUnyielding.png';

export const crownOfTheUnyielding: PillarShardItem = {
  kind: 'pillar_shard',
  delveRoomConfig: dualRoom(essencePoolMap.pride.id),
  inputs: {
    bottom: 6,
  },
  name: 'Crown of the Unyielding',
  description:
    'Pulled from the remains of another soul. This shard forges a connection between the two fragments of reality, allowing the extraction of the essence within.',
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'lifeFlourishing',
};
