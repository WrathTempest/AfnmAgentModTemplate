import { PillarShardItem } from '../../../../../../types/item';
import { penaltyRoom } from '../../../../../soulShardDelve/roomDefs/penaltyRoom';
import { ABSORBER_SHARD_POOL_ID } from '../../../../../soulShardDelve/rewardPools/shardPoolIds';

import icon from '../../../../../../assets/item/pillarShard/PressureCrucible.png';

export const pressureCrucible: PillarShardItem = {
  kind: 'pillar_shard',
  delveRoomConfig: penaltyRoom(ABSORBER_SHARD_POOL_ID),
  inputs: {
    bottom: 4,
  },
  name: 'Pressure Crucible',
  description:
    'Few reports have ever surfaced of those who have managed to pass the seventh wall. Those who have all share a similar trait. Their focus slips from the world, vanishing from records for decades or centuries at a time. What exactly causes this disassociation is unknown.',
  icon,
  stacks: 1,
  rarity: 'transcendent',
  realm: 'lifeFlourishing',
};
