import { PillarShardItem } from '../../../../../../types/item';
import { augmentedEliteRoom } from '../../../../../soulShardDelve/roomDefs/augmentedEliteRoom';
import { soulVisceraPool } from '../../../../../soulShardDelve/rewardPools/soulShardMaterialPools';

import icon from '../../../../../../assets/item/pillarShard/SinewReliquary.png';

export const sinewReliquary: PillarShardItem = {
  kind: 'pillar_shard',
  delveRoomConfig: augmentedEliteRoom(soulVisceraPool.id),
  inputs: {
    bottom: 5,
  },
  name: 'Sinew Reliquary',
  description:
    'It is fascinating how so many of the materials pulled from the souls of another share a common theme. It is almost as if there are universal constants that govern such things, regardless of the reality they exist within.',
  icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'lifeFlourishing',
};
