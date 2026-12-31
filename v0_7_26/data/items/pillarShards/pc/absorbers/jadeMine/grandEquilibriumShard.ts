import { PillarShardItem } from '../../../../../../types';
import { crystallineShellPool } from '../../../../../soulShardDelve/rewardPools/soulShardMaterialPools';
import { resurrectRoom } from '../../../../../soulShardDelve/roomDefs/resurrectRoom';
import iconAsset from '../../../../../../assets/item/pillarShard/GrandEquilibriumShard.png';

export const grandEquilibriumShard: PillarShardItem = {
  kind: 'pillar_shard',
  delveRoomConfig: resurrectRoom(crystallineShellPool.id),
  tooltip: 'Gives <num>60</num> stability to the <name>Soul Pillar</name>.',
  inputs: {
    bottom: 5,
  },
  name: 'Grand Equilibrium Shard',
  stability: 60,
  description:
    'It is strange how the variety of shards throughout the world affect the inner soul. However, there is some consistency through the patterns. Shards that fall from beyond invariably lower the stability of a cultivators soul, making it infinitely hard to push through the bottleneck to the next realm. Those mined from the depths of Linghe, however, have the opposite effect. Almost as if they are more compatible with our souls, in some fundemental way.',
  icon: iconAsset,
  stacks: 1,
  rarity: 'transcendent',
  realm: 'pillarCreation',
};
