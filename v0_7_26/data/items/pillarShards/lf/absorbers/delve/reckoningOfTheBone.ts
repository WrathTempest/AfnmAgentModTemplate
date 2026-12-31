import { PillarShardItem } from '../../../../../../types/item';
import { trioRoom } from '../../../../../soulShardDelve/roomDefs/trioRoom';
import { essencePoolMap } from '../../../../../soulShardDelve/rewardPools/essencePools';

import icon from '../../../../../../assets/item/pillarShard/ReckoningoftheBone.png';

export const reckoningOfTheBone: PillarShardItem = {
  kind: 'pillar_shard',
  delveRoomConfig: trioRoom(essencePoolMap.marrow.id),
  inputs: {
    bottom: 5,
  },
  name: 'Reckoning of the Bone',
  description:
    'The forms life takes within a cultivator are uncountable. Each must find their own path to breakthrough, for following the path of another is a sure way to failure.',
  icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'lifeFlourishing',
};
