import { PillarShardItem } from '../../../../../../types';
import { tr } from '../../../../../../util/translation';
import { eliteRoom } from '../../../../../soulShardDelve/roomDefs/eliteRoom';
import { crystallineShellPool } from '../../../../../soulShardDelve/rewardPools/soulShardMaterialPools';

import defenseIcon from '../../../../../../assets/item/pillarShard/defenseGemDefense.png';
import barrierIcon from '../../../../../../assets/item/pillarShard/defenseGemBarrier.png';
import barrierMitIcon from '../../../../../../assets/item/pillarShard/defenseGemBarrierMit.png';

export const defenseGem: PillarShardItem = {
  kind: 'pillar_shard',
  tooltip:
    'Grants either <num>+10%</num> <name>Barrier Effectiveness</name>, <num>+25%</num> <name>Max Barrier</name>, or <num>+30</num> <name>Protection</name> in combat. The stat affected can be chosen when it is placed.',
  inputs: {
    bottom: 5,
  },
  delveRoomConfig: eliteRoom(crystallineShellPool.id),
  name: 'Permanence of Form Gem',
  variants: [
    {
      title: 'Protection',
      displayName: tr('Protection', {}, 'combatStat'),
      icon: defenseIcon,
      combatBuffs: [
        {
          buff: {
            name: 'Permanence of Protection',
            icon: defenseIcon,
            canStack: false,
            stats: {
              protection: {
                value: 30,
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
      title: 'Barrier Effectiveness',
      displayName: tr('Barrier Effectiveness', {}, 'combatStat'),
      icon: barrierMitIcon,
      combatBuffs: [
        {
          buff: {
            name: 'Permanence of Barrier Effectiveness',
            icon: barrierMitIcon,
            canStack: false,
            stats: {
              barrierMitigation: {
                value: 10,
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
      title: 'Max Barrier',
      displayName: tr('Max Barrier', {}, 'combatStat'),
      icon: barrierIcon,
      combatBuffs: [
        {
          buff: {
            name: 'Permanence of Max Barrier',
            icon: barrierIcon,
            canStack: false,
            stats: {
              maxbarrier: {
                value: 0.25,
                stat: 'maxbarrier',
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
    'A strange phenomenon of the higher realms is how little of the power invested can be expressed to those who have not reached its heights. Most of the Qither used in the Soul Pillar is turned inward, forcing the firmament to relent. This requires immense strength, but little of that struggle manifests as tangible power to be actively wielded. Still, even a faint echo of such power is enough to make those of the higher realms like gods before the lower.',
  icon: defenseIcon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'pillarCreation',
};
