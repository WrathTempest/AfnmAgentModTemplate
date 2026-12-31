import { PillarShardItem } from '../../../../../../types/item';
import { swarmRoom } from '../../../../../soulShardDelve/roomDefs/swarmRoom';
import { crystallineShellPool } from '../../../../../soulShardDelve/rewardPools/soulShardMaterialPools';

import icon from '../../../../../../assets/item/pillarShard/EchooftheHollow.png';

export const echoOfTheHollow: PillarShardItem = {
  kind: 'pillar_shard',
  delveRoomConfig: swarmRoom(crystallineShellPool.id),
  inputs: {
    bottom: 4,
  },
  name: 'Echo of the Hollow',
  description:
    'The shards of souls infesting the world are a closely kept secret. Invisible and untouchable to all but a select few, they are the source of power of those wishing to push beyond the seventh wall. As a result, their mere existence is suppressed and denied to all those who have not reached Life Flourishing themselves.',
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'lifeFlourishing',
};
