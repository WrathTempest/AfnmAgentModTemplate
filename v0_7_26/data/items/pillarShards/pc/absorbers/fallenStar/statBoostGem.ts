import { PillarShardItem } from '../../../../../../types';
import { tr } from '../../../../../../util/translation';
import { swarmRoom } from '../../../../../soulShardDelve/roomDefs/swarmRoom';
import { soulVisceraPool } from '../../../../../soulShardDelve/rewardPools/soulShardMaterialPools';

import fleshIcon from '../../../../../../assets/item/pillarShard/statBoostFlesh.png';
import musclesIcon from '../../../../../../assets/item/pillarShard/statBoostMuscles.png';
import dantianIcon from '../../../../../../assets/item/pillarShard/statBoostDantian.png';
import digestionIcon from '../../../../../../assets/item/pillarShard/statBoostDigestion.png';
import eyesIcon from '../../../../../../assets/item/pillarShard/statBoostEyes.png';
import meridiansIcon from '../../../../../../assets/item/pillarShard/statBoostMeridians.png';

export const statBoostGem: PillarShardItem = {
  kind: 'pillar_shard',
  tooltip:
    'Grants <num>1</num> to either <name>Eyes</name>, <name>Meridians</name>, <name>Dantian</name>, <name>Muscles</name>, <name>Insight</name>, or <name>Flesh</name> when activated. The stat affected can be chosen when it is placed.',
  inputs: {
    bottom: 5,
  },
  delveRoomConfig: swarmRoom(soulVisceraPool.id),
  name: 'Body Enhancement Shard',
  variants: [
    {
      title: 'Flesh',
      displayName: tr('Flesh', {}, 'physicalStat'),
      icon: fleshIcon,
      physicalStats: {
        flesh: 1,
      },
    },
    {
      title: 'Muscles',
      displayName: tr('Muscles', {}, 'physicalStat'),
      icon: musclesIcon,
      physicalStats: {
        muscles: 1,
      },
    },
    {
      title: 'Dantian',
      displayName: tr('Dantian', {}, 'physicalStat'),
      icon: dantianIcon,
      physicalStats: {
        dantian: 1,
      },
    },
    {
      title: 'Insight',
      displayName: tr('Insight', {}, 'physicalStat'),
      icon: digestionIcon,
      physicalStats: {
        digestion: 1,
      },
    },
    {
      title: 'Eyes',
      displayName: tr('Eyes', {}, 'physicalStat'),
      icon: eyesIcon,
      physicalStats: {
        eyes: 1,
      },
    },
    {
      title: 'Meridians',
      displayName: tr('Meridians', {}, 'physicalStat'),
      icon: meridiansIcon,
      physicalStats: {
        meridians: 1,
      },
    },
  ],
  maxInstances: 3,
  stability: -25,
  description:
    'Though the threats Fallen Stars bring are many, so are the rewards. The most sought after of which are shards that can be incorporated into a Soul Pillar, to enhance and reinforce the physical form of the cultivator. This shard is one such example, consuming qither to reinforce the physical form of the bearer to immeasurable heights.',
  icon: fleshIcon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'pillarCreation',
};
