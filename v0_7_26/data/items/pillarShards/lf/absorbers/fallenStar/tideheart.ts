import { PillarShardItem } from '../../../../../../types/item';
import { hordeRoom } from '../../../../../soulShardDelve/roomDefs/hordeRoom';
import { essencePoolMap } from '../../../../../soulShardDelve/rewardPools/essencePools';

import icon from '../../../../../../assets/item/pillarShard/Tideheart.png';

export const tideheart: PillarShardItem = {
  kind: 'pillar_shard',
  delveRoomConfig: hordeRoom(essencePoolMap.pulse.id),
  inputs: {
    bottom: 5,
  },
  name: 'Tideheart',
  description:
    'Gathering the essences required to infuse life to grow is a task that requires extreme dedication. Time, risk, and exploration is all neccessary. However, such actions are always a gamble, as the firmament does not take kindly to those trying to force new reality into existence from it.',
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'lifeFlourishing',
};
