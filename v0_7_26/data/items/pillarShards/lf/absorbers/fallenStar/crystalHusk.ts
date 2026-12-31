import { PillarShardItem } from '../../../../../../types/item';
import { penaltyRoom } from '../../../../../soulShardDelve/roomDefs/penaltyRoom';
import { crystallineShellPool } from '../../../../../soulShardDelve/rewardPools/soulShardMaterialPools';

import icon from '../../../../../../assets/item/pillarShard/CrystalHusk.png';

export const crystalHusk: PillarShardItem = {
  kind: 'pillar_shard',
  delveRoomConfig: penaltyRoom(crystallineShellPool.id),
  inputs: {
    bottom: 5,
  },
  name: 'Crystal Husk',
  description:
    'Fallen stars have long threatened the safety of the world. Though those falling in the pillar creation realm are manageable by those looking to break through, those at higher realms are increasingly difficult to handle. Few have the strength to face these world-ending disasters, and even fewer desire to risk their long lives in such an endeavour. As a result, it is only the alliance of many that push back threats such as these.',
  icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'lifeFlourishing',
};
