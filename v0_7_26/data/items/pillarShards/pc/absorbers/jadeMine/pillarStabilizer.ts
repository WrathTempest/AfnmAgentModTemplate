import { PillarShardItem } from '../../../../../../types/item';
import { swarmRoom } from '../../../../../soulShardDelve/roomDefs/swarmRoom';
import { crystallineShellPool } from '../../../../../soulShardDelve/rewardPools/soulShardMaterialPools';

import icon from '../../../../../../assets/item/pillarShard/pillarStabilizer.png';

export const pillarStabilizer: PillarShardItem = {
  kind: 'pillar_shard',
  delveRoomConfig: swarmRoom(crystallineShellPool.id),
  tooltip: 'Gives <num>5</num> stability to the <name>Soul Pillar</name>.',
  inputs: {
    bottom: 1,
  },
  name: 'Pillar Stabilizer',
  stability: 5,
  description:
    'One of the fundamental components that supports the eventual world built around the soul pillar. The firmament itself shudders each time these are activated and empowered by qitheric energy, as the cultivator forces a new reality of their own to come into being.',
  icon: icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'pillarCreation',
};
