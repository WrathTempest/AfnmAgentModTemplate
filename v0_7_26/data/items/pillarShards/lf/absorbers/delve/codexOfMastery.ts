import { PillarShardItem } from '../../../../../../types/item';
import { trioRoom } from '../../../../../soulShardDelve/roomDefs/trioRoom';
import { TECHNIQUE_SHARD_POOL_ID } from '../../../../../soulShardDelve/rewardPools/shardPoolIds';

import icon from '../../../../../../assets/item/pillarShard/CodexofMastery.png';

export const codexOfMastery: PillarShardItem = {
  kind: 'pillar_shard',
  delveRoomConfig: trioRoom(TECHNIQUE_SHARD_POOL_ID),
  inputs: {
    bottom: 5,
  },
  name: 'Codex of Mastery',
  description:
    'A small fragment of another reality. When empowered by qither, peering into its depths reveals secrets of the world. Everything is connected, layers upon layers stretching out to infinity.',
  icon,
  stacks: 1,
  rarity: 'transcendent',
  realm: 'lifeFlourishing',
};
