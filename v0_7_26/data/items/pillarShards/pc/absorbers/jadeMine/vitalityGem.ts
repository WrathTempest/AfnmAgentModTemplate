import { PillarShardItem } from '../../../../../../types';
import { tr } from '../../../../../../util/translation';
import { blessingSelectRoom } from '../../../../../soulShardDelve/roomDefs/blessingSelectRoom';
import iconAsset from '../../../../../../assets/item/pillarShard/VitalityGem.png';
import iconAssetOverheal from '../../../../../../assets/item/pillarShard/VitalityGemOverheal.png';
import iconAssetBarrier from '../../../../../../assets/item/pillarShard/VitalityGemBarrier.png';
import iconAssetTemphp from '../../../../../../assets/item/pillarShard/VitalityGemTempHp.png';

export const vitalityGem: PillarShardItem = {
  kind: 'pillar_shard',
  name: 'Vitality Gem',
  delveRoomConfig: blessingSelectRoom(),
  description:
    'The Yu Mai mine is one of the few reliable sources of pillar shards known in the world. However, such access comes at a steep cost. The bloom has overtaken its depths, infecting any who venture into its jade depths. The Jade Serpent sect tightly controls access to this place to limit the spread of the corruption, as if it truly spread to the wider world it would doom all.',
  tooltip:
    'Grants either <num>+15%</num> <name>Healing Boost</name>, <num>+15%</num> <name>Bulwark Overheal</name>, <num>+15%</num> <name>Barrier Boost</name>, or <num>+15%</num> <name>Temporary Health Boost</name> in combat. The stat affected can be chosen when it is placed.',
  icon: iconAsset,
  variants: [
    {
      title: 'Healing Boost',
      displayName: tr('Healing Boost', {}, 'combatStat'),
      icon: iconAsset,
      combatBuffs: [
        {
          buff: {
            name: 'Vitality through Healing',
            icon: iconAsset,
            canStack: true,
            stats: {
              healingBoost: {
                value: 15,
                stat: undefined,
                scaling: 'stacks',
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
      title: 'Bulwark Overheal',
      displayName: tr('Bulwark Overheal', {}, 'combatStat'),
      icon: iconAssetOverheal,
      combatBuffs: [
        {
          buff: {
            name: 'Vitality through Bulwark Overhealing',
            icon: iconAssetOverheal,
            canStack: true,
            stats: {
              overheal: {
                value: 15,
                stat: undefined,
                scaling: 'stacks',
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
      title: 'Barrier Boost',
      displayName: tr('Barrier', {}, 'combatStat'),
      icon: iconAssetBarrier,
      combatBuffs: [
        {
          buff: {
            name: 'Vitality through Barrier',
            icon: iconAssetBarrier,
            canStack: true,
            stats: {
              barrierBoost: {
                value: 15,
                stat: undefined,
                scaling: 'stacks',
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
      title: 'Temporary Health Boost',
      displayName: tr('Temporary Health Boost', {}, 'combatStat'),
      icon: iconAssetTemphp,
      combatBuffs: [
        {
          buff: {
            name: 'Vitality through Temporary Health',
            icon: iconAssetTemphp,
            canStack: true,
            stats: {
              temphpBoost: {
                value: 15,
                stat: undefined,
                scaling: 'stacks',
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
  stability: -15,
  maxInstances: 2,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'pillarCreation',
  inputs: {
    bottom: 5,
  },
};
