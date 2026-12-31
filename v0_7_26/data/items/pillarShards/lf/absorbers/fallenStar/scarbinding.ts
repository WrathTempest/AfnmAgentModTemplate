import { PillarShardItem } from '../../../../../../types/item';
import { cursedRewardRoom } from '../../../../../soulShardDelve/roomDefs/cursedRewardRoom';
import { essencePoolMap } from '../../../../../soulShardDelve/rewardPools/essencePools';

import icon from '../../../../../../assets/item/pillarShard/Scarbinding.png';

export const scarbinding: PillarShardItem = {
  kind: 'pillar_shard',
  delveRoomConfig: cursedRewardRoom(essencePoolMap.scar.id),
  inputs: {
    bottom: 5,
  },
  name: 'Scarbinding',
  description:
    'The memory of pain can be a powerful teacher. Extracting such elements from the deaths of another is a common practice amongst those striving to break the seventh wall. There is truly no other way to progress, as the firmament constantly beats down without any barrier to push its ravages from the soul of those trying to break through.',
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'lifeFlourishing',
};
