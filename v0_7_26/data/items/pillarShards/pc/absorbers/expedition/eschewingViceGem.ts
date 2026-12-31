import { PillarShardItem } from '../../../../../../types';
import { soulVisceraPool } from '../../../../../soulShardDelve/rewardPools/soulShardMaterialPools';
import { cursedRewardRoom } from '../../../../../soulShardDelve/roomDefs/cursedRewardRoom';
import iconAsset from '../../../../../../assets/item/pillarShard/EschewingViceGem.png';

export const eschewingViceGem: PillarShardItem = {
  kind: 'pillar_shard',
  tooltip:
    'Grants <num>+3</num> <name>Muscles</name> but lose <num>1</num> <name>Items Per Round</name>.',
  inputs: {
    bottom: 6,
  },
  delveRoomConfig: cursedRewardRoom(soulVisceraPool.id),
  name: 'Eschewing Vice Gem',
  variants: [
    {
      title: 'Eschewing Vice Gem',
      icon: iconAsset,
      physicalStats: {
        muscles: 3,
      },
      socialStats: {
        pillsPerRound: -1,
      },
    },
  ],
  stability: -20,
  maxInstances: 1,
  description:
    'There is a strange mirror of our world in the Tai Kong realm, where the boundaries between reality and illusion blur. Herbs and items pulled from within are familiar, but just different enough to be visibly of a different lineage. As if they developed in parallel, for eons.',
  icon: iconAsset,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'pillarCreation',
};
