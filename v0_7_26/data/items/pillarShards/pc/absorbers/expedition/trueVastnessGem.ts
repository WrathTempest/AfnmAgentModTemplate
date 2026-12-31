import { PillarShardItem } from '../../../../../../types';
import { tr } from '../../../../../../util/translation';
import { crystallineShellPool } from '../../../../../soulShardDelve/rewardPools/soulShardMaterialPools';
import { hordeRoom } from '../../../../../soulShardDelve/roomDefs/hordeRoom';
import iconAssetBarrier from '../../../../../../assets/item/pillarShard/TrueVastnessGemBarrier.png';
import iconAssetHealth from '../../../../../../assets/item/pillarShard/TrueVastnessGemHealth.png';
import iconAssetToxicity from '../../../../../../assets/item/pillarShard/TrueVastnessGemToxicity.png';

export const trueVastnessGem: PillarShardItem = {
  kind: 'pillar_shard',
  tooltip:
    'Grants either <num>+20%</num> <name>Max Health</name>, <num>+20%</num> <name>Max Barrier</name>, or <num>+20%</num> <name>Max Toxicity</name> in combat. The stat affected can be chosen when it is placed.',
  inputs: {
    bottom: 5,
  },
  delveRoomConfig: hordeRoom(crystallineShellPool.id),
  name: 'True Vastness Gem',
  variants: [
    {
      title: 'Max Barrier',
      displayName: tr('Max Barrier', {}, 'combatStat'),
      icon: iconAssetBarrier,
      combatBuffs: [
        {
          buff: {
            name: 'Vast Barrier',
            icon: iconAssetBarrier,
            canStack: false,
            stats: {
              maxbarrier: {
                value: 0.2,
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
    {
      title: 'Max Health',
      displayName: tr('Max Health', {}, 'combatStat'),
      icon: iconAssetHealth,
      combatBuffs: [
        {
          buff: {
            name: 'Vast Health',
            icon: iconAssetHealth,
            canStack: false,
            stats: {
              maxhp: {
                value: 0.2,
                stat: 'maxhp',
              },
            },
            onCombatStartEffects: [
              {
                kind: 'heal',
                amount: {
                  value: 0.2,
                  stat: 'maxhp',
                },
              },
            ],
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
      title: 'Max Toxicity',
      displayName: tr('Max Toxicity', {}, 'combatStat'),
      icon: iconAssetToxicity,
      combatBuffs: [
        {
          buff: {
            name: 'Vast Toxicity',
            icon: iconAssetToxicity,
            canStack: false,
            stats: {
              maxtoxicity: {
                value: 0.2,
                stat: 'maxtoxicity',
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
    'Where the expeditions lead has been the matter of much debate. Is it a constructed formation-realm like the Mystical Regions, made by some forgotten cultivator? A natural formation that is as-of-yet not understood? A shard of another world entirely? Whatever the truth is, the artefacts that can be pulled from within are real, and as such there is always eager delvers to head within.',
  icon: iconAssetBarrier,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'pillarCreation',
};
