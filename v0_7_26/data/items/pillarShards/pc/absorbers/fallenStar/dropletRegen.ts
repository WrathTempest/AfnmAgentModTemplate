import { PillarShardItem } from '../../../../../../types';
import { resurrectRoom } from '../../../../../soulShardDelve/roomDefs/resurrectRoom';
import { soulVisceraPool } from '../../../../../soulShardDelve/rewardPools/soulShardMaterialPools';

import icon from '../../../../../../assets/item/pillarShard/dropletRegen.png';

export const dropletRegen: PillarShardItem = {
  kind: 'pillar_shard',
  tooltip:
    'Grants either <num>+1</num> <name>Droplet Regeneration</name> or <num>+4</num> <name>Max Droplets</name>. The stat affected can be chosen when it is placed.',
  inputs: {
    bottom: 6,
  },
  delveRoomConfig: resurrectRoom(soulVisceraPool.id),
  name: 'Qither Siphon Shard',
  variants: [
    {
      title: 'Droplet Regeneration',
      icon: icon,
      dropletRegen: 1,
    },
    {
      title: 'Max Droplets',
      icon: icon,
      maxDroplets: 4,
    },
  ],
  stability: -25,
  maxInstances: 2,
  description:
    'How Qi and qither relate has been a topic of much debate amongst scholars. Most agree that qither is a higher form of Qi, given that producing even a drop of qither requires unimaginable densities of Qi. However, only Qi has proven easy to manipulate by most cultivators. It is through Qi that they have reached ascension, not qither. So, what is truly the higher power?',
  icon: icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'pillarCreation',
};
