import { PillarShardItem } from '../../../../../../types/item';
import { hordeRoom } from '../../../../../soulShardDelve/roomDefs/hordeRoom';
import { crystallineShellPool } from '../../../../../soulShardDelve/rewardPools/soulShardMaterialPools';

import icon from '../../../../../../assets/item/pillarShard/soulReinforcer.png';

export const soulReinforcer: PillarShardItem = {
  kind: 'pillar_shard',
  delveRoomConfig: hordeRoom(crystallineShellPool.id),
  tooltip: 'Gives <num>20</num> stability to the <name>Soul Pillar</name>.',
  inputs: {
    bottom: 2,
  },
  name: 'Soul Reinforcer',
  stability: 20,
  description:
    'A stronger variant of the Pillar Stabilizer, with equally higher qitheric requirements. Why exactly these form in the dark depths beneath the surface is unknown, but great mining operations have long run on the rare promise of uncovering these essential shards.',
  icon: icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'pillarCreation',
};
