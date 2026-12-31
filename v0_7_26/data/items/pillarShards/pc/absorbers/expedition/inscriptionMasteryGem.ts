import { PillarShardItem } from '../../../../../../types';
import { tr } from '../../../../../../util/translation';
import { augmentedEliteRoom } from '../../../../../soulShardDelve/roomDefs/augmentedEliteRoom';
import { soulVisceraPool } from '../../../../../soulShardDelve/rewardPools/soulShardMaterialPools';

import powerIcon from '../../../../../../assets/item/pillarShard/ExpressionofDestructionGem.png';

export const inscriptionMasteryGem: PillarShardItem = {
  kind: 'pillar_shard',
  tooltip:
    'Grants either <num>+15%</num> <name>Item Effectiveness</name>, <num>+15%</num> <name>Artefact Power</name>, or <num>+1</num> <name>Formation Part Recovery</name> in combat. The stat affected can be chosen when it is placed.',
  inputs: {
    bottom: 5,
  },
  delveRoomConfig: augmentedEliteRoom(soulVisceraPool.id),
  name: 'Inscription Mastery Gem',
  variants: [
    {
      title: 'Inscription of Item Effectiveness',
      displayName: tr('Item Effectiveness', {}, 'combatStat'),
      icon: powerIcon,
      combatBuffs: [
        {
          buff: {
            name: 'Inscription of Item Effectiveness',
            icon: powerIcon,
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
    },
    {
      title: 'Inscription of Artefact Power',
      displayName: tr('Artefact Power', {}, 'combatStat'),
      icon: powerIcon,
      combatBuffs: [
        {
          buff: {
            name: 'Inscription of Artefact Power',
            icon: powerIcon,
            canStack: false,
            stats: {
              artefactpower: {
                value: 0.15,
                stat: 'artefactpower',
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
      title: 'Inscription of Formation Part Recovery',
      displayName: tr('Formation Part Recovery', {}, 'combatStat'),
      icon: powerIcon,
      combatBuffs: [
        {
          buff: {
            name: 'Inscription of Formation Part Recovery',
            icon: powerIcon,
            canStack: false,
            stats: {
              formationPartRecovery: {
                value: 1,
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
  stability: -20,
  maxInstances: 1,
  description:
    'The most prominent feature of the depths of the Tai Kong realm are formations. These strange inscriptions pulse with power, seal great treasures, and are one of the most intact features of the esoteric realm. Whoever built that place was evidently a master of the art, and applied that mastery liberally.',
  icon: powerIcon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'pillarCreation',
};
