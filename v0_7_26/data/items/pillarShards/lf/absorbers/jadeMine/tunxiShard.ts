import { PillarShardItem } from '../../../../../../types/item';
import { eliteRoom } from '../../../../../soulShardDelve/roomDefs/eliteRoom';
import { essencePoolMap } from '../../../../../soulShardDelve/rewardPools/essencePools';

import icon from '../../../../../../assets/item/pillarShard/TunxiShard.png';

export const tunxiShard: PillarShardItem = {
  kind: 'pillar_shard',
  delveRoomConfig: eliteRoom(essencePoolMap.breath.id),
  inputs: {
    bottom: 4,
  },
  name: 'Tunxi Shard',
  description:
    'The difference between a qither-channelling shard and a qither-absorbing shard is a matter of much debate. There are two main camps. The first say that absorbers convert the qither into a new form that is more condusive to producing physical forms. The second say that it instead is moving the qither at a tangent to reality, allowing it to be shaped without the constraints of the real world. Both have their merits, and the truth is likely a combination of the two.',
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'lifeFlourishing',
};
