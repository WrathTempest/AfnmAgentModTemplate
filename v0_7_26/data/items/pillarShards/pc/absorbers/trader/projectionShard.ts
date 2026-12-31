import { PillarShardItem } from '../../../../../../types';
import { penaltyRoom } from '../../../../../soulShardDelve/roomDefs/penaltyRoom';
import { soulVisceraPool } from '../../../../../soulShardDelve/rewardPools/soulShardMaterialPools';

import icon from '../../../../../../assets/item/pillarShard/projectionShard.png';

export const projectionShard: PillarShardItem = {
  kind: 'pillar_shard',
  tooltip:
    'Grants <num>+1</num> <name>Item Per Round</name> and <name>Insight</name>, but reduces <name>Eyes</name>, <name>Meridians</name>, <name>Dantian</name>, <name>Muscles</name>, and <name>Flesh</name> by <num>1</num>.',
  inputs: {
    bottom: 6,
  },
  delveRoomConfig: penaltyRoom(soulVisceraPool.id),
  name: 'Qi Projection Shard',
  variants: [
    {
      title: '',
      icon: icon,
      physicalStats: {
        muscles: -1,
        eyes: -1,
        meridians: -1,
        dantian: -1,
        flesh: -1,
        digestion: 1,
      },
      socialStats: {
        pillsPerRound: 1,
      },
    },
  ],
  stability: -45,
  maxInstances: 1,
  description:
    'The ability to project Qi into tools, creations, and devices is the core of the development of Qi-based arts for untold millennia. Starting from the days of Dong Tiang, where the art of injecting Qi into herbs and other materials to form pills that could empower the imbiber was first discovered, the potential of Qi projection has only grown. Now the applications are endless, from Formation Parts that strike at the users foes to Concoctions that can rend flesh from bones, Qi projection is the key to unlocking new heights of power and creativity.',
  icon: icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'pillarCreation',
};
