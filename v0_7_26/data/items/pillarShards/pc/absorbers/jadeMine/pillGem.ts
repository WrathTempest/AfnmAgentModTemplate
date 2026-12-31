import { PillarShardItem } from '../../../../../../types';
import { tr } from '../../../../../../util/translation';
import { cursedRewardRoom } from '../../../../../soulShardDelve/roomDefs/cursedRewardRoom';
import { soulVisceraPool } from '../../../../../soulShardDelve/rewardPools/soulShardMaterialPools';

import effectivenessIcon from '../../../../../../assets/item/pillarShard/pillEffectiveness.png';
import resistanceIcon from '../../../../../../assets/item/pillarShard/pillResistance.png';

export const pillGem: PillarShardItem = {
  kind: 'pillar_shard',
  tooltip:
    'Grants either <num>+15%</num> <name>Item Effectiveness</name> or <num>+15%</num> <name>Toxicity Resistance</name> during combat and crafting. The stat affected can be chosen when it is placed.',
  inputs: {
    bottom: 5,
  },
  delveRoomConfig: cursedRewardRoom(soulVisceraPool.id),
  name: 'Insightful Peak Gem',
  variants: [
    {
      title: 'Item Effectiveness',
      displayName: tr('Item Effectiveness', {}, 'combatStat'),
      icon: effectivenessIcon,
      combatBuffs: [
        {
          buff: {
            name: 'Insightful Item Effectiveness',
            icon: effectivenessIcon,
            canStack: false,
            stats: {
              itemEffectiveness: {
                value: 15,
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
      craftingBuffs: [
        {
          buff: {
            name: 'Insightful Item Effectiveness',
            icon: effectivenessIcon,
            canStack: false,
            stats: {
              itemEffectiveness: {
                value: 15,
                stat: undefined,
              },
            },
            stacks: 1,
            effects: [],
            displayLocation: 'none',
          },
          buffStacks: {
            value: 1,
            stat: undefined,
          },
        },
      ],
    },
    {
      title: 'Toxicity Resistance',
      displayName: tr('Toxicity Resistance', {}, 'combatStat'),
      icon: resistanceIcon,
      combatBuffs: [
        {
          buff: {
            name: 'Insightful Toxicity Resistance',
            icon: resistanceIcon,
            canStack: false,
            stats: {
              resistance: {
                value: 15,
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
      craftingBuffs: [
        {
          buff: {
            name: 'Insightful Toxicity Resistance',
            icon: resistanceIcon,
            canStack: false,
            stats: {
              resistance: {
                value: 15,
                stat: undefined,
              },
            },
            stacks: 1,
            effects: [],
            displayLocation: 'none',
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
    "It is strange how the sources of shards affects how they interact with a cultivator's body. Those that fall from the heavens, brought by stars, strengthen the body and soul in new and unpredictable ways. Those that are mined from the depths of the world, however, merely enhance what is already there. Does this mean that terrestrial shards are weaker than heavenly? Or do they simple resonate more closely with cultivators born of this world?",
  icon: effectivenessIcon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'pillarCreation',
};
