import { PillarShardItem } from '../../../../../../types/item';
import { directRewardRoom } from '../../../../../soulShardDelve/roomDefs/directRewardRoom';
import { soulVisceraPool } from '../../../../../soulShardDelve/rewardPools/soulShardMaterialPools';

import icon from '../../../../../../assets/item/pillarShard/TraceoftheVein.png';

export const traceOfTheVein: PillarShardItem = {
  kind: 'pillar_shard',
  delveRoomConfig: directRewardRoom(soulVisceraPool.id),
  inputs: {
    bottom: 3,
  },
  name: 'Trace of the Vein',
  description:
    'The essence of life is a twisted thing. The seed of a thought, and idea, is nurtured by a cultivator until it blooms into more. To that, one must introduce variation, chaos, to truly allow it to evolve. For forcing a particular form is not life.',
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'lifeFlourishing',
};
