import { PillarShardItem } from '../../../../../../types';
import { dualRoom } from '../../../../../soulShardDelve/roomDefs/dualRoom';
import { crystallineShellPool } from '../../../../../soulShardDelve/rewardPools/soulShardMaterialPools';

import icon from '../../../../../../assets/item/pillarShard/grandGem.png';

export const grandGemShard: PillarShardItem = {
  kind: 'pillar_shard',
  tooltip:
    'Grants <num>1</num> to all of <name>Eyes</name>, <name>Meridians</name>, <name>Dantian</name>, <name>Muscles</name>, <name>Insight</name>, and <name>Flesh</name>.',
  inputs: {
    bottom: 5,
  },
  delveRoomConfig: dualRoom(crystallineShellPool.id),
  name: 'Grand Core Shard',
  variants: [
    {
      title: 'Grand Core',
      icon: icon,
      physicalStats: {
        dantian: 1,
        digestion: 1,
        eyes: 1,
        muscles: 1,
        meridians: 1,
        flesh: 1,
      },
    },
  ],
  stability: -50,
  maxInstances: 2,
  description:
    'A chunk of exceedingly powerful qi-infused and attuned material, this shard is harvested from the very core of a Fallen Star. It is said that the fallen stars are the lights that can be seen in the night sky, fallen to the earth as a result of a great calamity. Yet this is mere speculation, and no true proof as to the source has been ever made public.',
  icon: icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'pillarCreation',
};
