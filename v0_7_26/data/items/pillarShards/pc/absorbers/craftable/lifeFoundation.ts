import { PillarShardItem } from '../../../../../../types/item';
import { reinforcementRoom } from '../../../../../soulShardDelve/roomDefs/reinforcementRoom';
import { soulVisceraPool } from '../../../../../soulShardDelve/rewardPools/soulShardMaterialPools';
import icon from '../../../../../../assets/item/pillarShard/lifeFoundation.png';

export const lifeFoundation: PillarShardItem = {
  kind: 'pillar_shard',
  delveRoomConfig: reinforcementRoom(soulVisceraPool.id),
  tooltip: 'Gives <num>35</num> stability to the <name>Soul Pillar</name>.',
  inputs: {
    bottom: 3,
  },
  name: 'Life Foundation',
  stability: 35,
  description:
    'Considered the ultimate variant of the Pillar Stabilizer, with equally staggering qitheric requirements. A man made creation after countless eras of research efforts, this shard splices together a Pillar Stabilizer and Soul Reinforcer to create this impressive pillar shard.',
  icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'pillarCreation',
};
