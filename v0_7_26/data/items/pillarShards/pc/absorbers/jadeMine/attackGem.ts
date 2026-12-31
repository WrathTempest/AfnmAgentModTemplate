import { PillarShardItem } from '../../../../../../types';
import { tr } from '../../../../../../util/translation';
import { augmentedEliteRoom } from '../../../../../soulShardDelve/roomDefs/augmentedEliteRoom';
import { soulVisceraPool } from '../../../../../soulShardDelve/rewardPools/soulShardMaterialPools';

import powerIcon from '../../../../../../assets/item/pillarShard/attackGemPower.png';
import critIcon from '../../../../../../assets/item/pillarShard/attackGemCrit.png';
import critdamIcon from '../../../../../../assets/item/pillarShard/attackGemCritdam.png';

export const attackGem: PillarShardItem = {
  kind: 'pillar_shard',
  tooltip:
    'Grants either <num>+15%</num> <name>Power</name>, <num>+5%</num> <name>Crit Chance</name>, or <num>+50%</num> <name>Crit Multiplier</name> in combat. The stat affected can be chosen when it is placed.',
  inputs: {
    bottom: 5,
  },
  delveRoomConfig: augmentedEliteRoom(soulVisceraPool.id),
  name: 'Expression of Destruction Gem',
  variants: [
    {
      title: 'Power',
      displayName: tr('Power', {}, 'combatStat'),
      icon: powerIcon,
      combatBuffs: [
        {
          buff: {
            name: 'Expression of Power',
            icon: powerIcon,
            canStack: false,
            stats: {
              power: {
                value: 0.15,
                stat: 'power',
              },
            },
            stacks: 1,
          },
          buffStacks: {
            value: 1,
            stat: undefined,
          },
        },
      ],
    },
    {
      title: 'Critical Chance',
      icon: critIcon,
      combatBuffs: [
        {
          buff: {
            name: 'Expression of Critical Chance',
            icon: critIcon,
            canStack: false,
            stats: {
              critchance: {
                value: 5,
                stat: undefined,
              },
            },
            stacks: 1,
          },
          buffStacks: {
            value: 1,
            stat: undefined,
          },
        },
      ],
    },
    {
      title: 'Critical Multiplier',
      displayName: tr('Critical Multiplier', {}, 'combatStat'),
      icon: critdamIcon,
      combatBuffs: [
        {
          buff: {
            name: 'Expression of Critical Multiplier',
            icon: critdamIcon,
            canStack: false,
            stats: {
              critmultiplier: {
                value: 50,
                stat: undefined,
              },
            },
            stacks: 1,
          },
          buffStacks: {
            value: 1,
            stat: undefined,
          },
        },
      ],
    },
  ],
  stability: -10,
  maxInstances: 1,
  description:
    'The Jade Forest has long stood as one of the centers of cultivation in the world. It is said that here the first ascender, Ru Gong, awakened and harnessed the power of the land itself. Truly, few other places in the world contain the sheer density of natural treasures that could have allowed someone to ascend without the aids we now take for granted. This gem too is a testament to the riches lying there, mined from beneath the bows of the crystalline trees that give the forest its name.',
  icon: powerIcon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'pillarCreation',
};
