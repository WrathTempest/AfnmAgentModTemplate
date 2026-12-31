import { PillarShardItem } from '../../../../../../types';
import { tr } from '../../../../../../util/translation';
import { soulVisceraPool } from '../../../../../soulShardDelve/rewardPools/soulShardMaterialPools';
import { resurrectRoom } from '../../../../../soulShardDelve/roomDefs/resurrectRoom';
import iconAsset from '../../../../../../assets/item/pillarShard/EternalHeartGem.png';
import iconAssetTemphp from '../../../../../../assets/item/pillarShard/EternalHeartGemTemphp.png';
import iconAssetHealing from '../../../../../../assets/item/pillarShard/EternalHeartGemHealing.png';

export const eternalHeartGem: PillarShardItem = {
  kind: 'pillar_shard',
  tooltip: `Grants one of the following effects during combat:
    <br/>
    <ul>
    <li>Gain <num>30%</num> barrier at the start of combat.</li>
    <li>Gain <num>50%</num> temporary health at the start of combat.</li>
    <li>Heal for your max health at the start of combat.</li>
    </ul>
    The effect can be chosen when it is placed.`,
  inputs: {
    bottom: 6,
  },
  delveRoomConfig: resurrectRoom(soulVisceraPool.id),
  name: 'Eternal Heart Gem',
  variants: [
    {
      title: 'Barrier',
      displayName: tr('Barrier', {}, 'combatStat'),
      icon: iconAsset,
      combatBuffs: [
        {
          buff: {
            name: 'Eternal Barrier',
            icon: iconAsset,
            canStack: true,
            stats: {},
            stacks: 1,
            onCombatStartEffects: [
              {
                kind: 'barrier',
                amount: {
                  value: 0.3,
                  stat: 'maxbarrier',
                },
              },
              {
                kind: 'negate',
              },
            ],
          },
          buffStacks: {
            value: 1,
            stat: undefined,
          },
        },
      ],
    },
    {
      title: 'Temporary Health',
      displayName: tr('Temporary Health', {}, 'combatStat'),
      icon: iconAssetTemphp,
      combatBuffs: [
        {
          buff: {
            name: 'Eternal Temporary Health',
            icon: iconAssetTemphp,
            canStack: true,
            stats: {},
            stacks: 1,
            onCombatStartEffects: [
              {
                kind: 'temporaryHealth',
                amount: {
                  value: 0.5,
                  stat: 'maxhp',
                },
              },
              {
                kind: 'negate',
              },
            ],
          },
          buffStacks: {
            value: 1,
            stat: undefined,
          },
        },
      ],
    },
    {
      title: 'Healing',
      displayName: tr('Healing', {}, 'combatStat'),
      icon: iconAssetHealing,
      combatBuffs: [
        {
          buff: {
            name: 'Eternal Healing',
            icon: iconAssetHealing,
            canStack: true,
            stats: {},
            stacks: 1,
            tooltip: 'At the start of combat heal for your max health.',
            onCombatStartEffects: [
              {
                kind: 'heal',
                amount: {
                  value: 1,
                  stat: undefined,
                  eqn: 'maxhp',
                },
              },
              {
                kind: 'negate',
              },
            ],
          },
          buffStacks: {
            value: 1,
            stat: undefined,
          },
        },
      ],
    },
  ],
  stability: -30,
  maxInstances: 1,
  description:
    'Stories of those who delved into the depths of the earth have persisted for as long as we have recorded history. However, few places in the world actually provide value to doing this exploration. To date, there are only a handful of such locations, each controlled by a powerful sect or house. With the treasures from within they consolidate their power, crushing all those who would seek to challenge them.',
  icon: iconAsset,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'pillarCreation',
};
