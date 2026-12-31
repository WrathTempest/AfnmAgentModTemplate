import { PillarShardItem } from '../../../../../../types';
import { tr } from '../../../../../../util/translation';
import { soulVisceraPool } from '../../../../../soulShardDelve/rewardPools/soulShardMaterialPools';
import { trioRoom } from '../../../../../soulShardDelve/roomDefs/trioRoom';
import iconAsset from '../../../../../../assets/item/pillarShard/FuryShard.png';

export const furyShard: PillarShardItem = {
  kind: 'pillar_shard',
  tooltip: `Grants one of the following effects during combat:
    <br/>
    <ul>
    <li>Start with <num>+30%</num> <name>Power</name>, then gain <num>+3%</num> at the end of each round.</li>
    <li>Start with <num>+50%</num> <name>Critical Multiplier</name>, then gain <num>+5%</num> at the end of each round.</li>
    <li>Start with <num>+5%</num> <name>Damage Boost</name>, then gain <num>+0.5%</num> at the end of each round.</li>
    </ul>
    The effect can be chosen when it is placed.`,
  inputs: {
    bottom: 6,
  },
  delveRoomConfig: trioRoom(soulVisceraPool.id),
  name: 'Fury Shard',
  variants: [
    {
      title: 'Power',
      displayName: tr('Power', {}, 'combatStat'),
      icon: iconAsset,
      combatBuffs: [
        {
          buff: {
            name: 'Furious Power',
            icon: iconAsset,
            canStack: true,
            stats: {
              power: {
                value: 0.03,
                stat: 'power',
                scaling: 'stacks',
              },
            },
            stacks: 10,
            onRoundEffects: [
              {
                kind: 'add',
                amount: {
                  value: 1,
                  stat: undefined,
                },
              },
            ],
          },
          buffStacks: {
            value: 10,
            stat: undefined,
          },
        },
      ],
    },
    {
      title: 'Critical Multiplier',
      displayName: tr('Critical Multiplier', {}, 'combatStat'),
      icon: iconAsset,
      combatBuffs: [
        {
          buff: {
            name: 'Furious Critical Multiplier',
            icon: iconAsset,
            canStack: true,
            stats: {
              critmultiplier: {
                value: 5,
                stat: undefined,
                scaling: 'stacks',
              },
            },
            stacks: 10,
            onRoundEffects: [
              {
                kind: 'add',
                amount: {
                  value: 1,
                  stat: undefined,
                },
              },
            ],
          },
          buffStacks: {
            value: 10,
            stat: undefined,
          },
        },
      ],
    },
    {
      title: 'Damage Boost',
      displayName: tr('Damage Boost', {}, 'combatStat'),
      icon: iconAsset,
      combatBuffs: [
        {
          buff: {
            name: 'Furious Damage Boost',
            icon: iconAsset,
            canStack: true,
            stats: {
              damageBoost: {
                value: 0.5,
                stat: undefined,
                scaling: 'stacks',
              },
            },
            stacks: 10,
            onRoundEffects: [
              {
                kind: 'add',
                amount: {
                  value: 1,
                  stat: undefined,
                },
              },
            ],
          },
          buffStacks: {
            value: 10,
            stat: undefined,
          },
        },
      ],
    },
  ],
  stability: -40,
  maxInstances: 1,
  description:
    'The corruption of the Yu Mai mine has ravaged the once-thriving jade forest. The only ones who remain in that cursed place are the Jade Serpent sect, trading their own longevity for the power gained from braving the depths of the mine. However, such actions leaves its mark on the cultivators drawing its darkness, and as a result a Jade Serpent member can instantly be recognised by the crystalline growths covering their body.',
  icon: iconAsset,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'pillarCreation',
};
