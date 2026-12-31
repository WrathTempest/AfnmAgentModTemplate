import {
  BuffEffect,
  elementToName,
  PillarShardItem,
  techniqueElements,
} from '../../../../../../types';
import { tr } from '../../../../../../util/translation';
import { trioRoom } from '../../../../../soulShardDelve/roomDefs/trioRoom';
import { soulVisceraPool } from '../../../../../soulShardDelve/rewardPools/soulShardMaterialPools';

import boostIcon from '../../../../../../assets/item/pillarShard/combatCapstoneBoost.png';
import critDamIcon from '../../../../../../assets/item/pillarShard/combatCapstoneCritDam.png';
import drIcon from '../../../../../../assets/item/pillarShard/combatCapstoneDr.png';
import regenIcon from '../../../../../../assets/item/pillarShard/combatCapstoneRegen.png';

export const combatCapstoneGem: PillarShardItem = {
  kind: 'pillar_shard',
  tooltip: `Grants one of the following effects during combat:
    <br/>
    <ul>
    <li>Reduce incoming damage by <num>50%</num>, losing <num>5%</num> after each technique.</li>
    <li>Gain <num>+150%</num> <name>Critical Multiplier</name> when at full health.</li>
    <li>Gain a <num>+5%</num> stacking <name>Boost</name> for the technique types you use, halving at the end of each round.</li>
    <li>Restore <num>+1%</num> <name>Max Health</name> after each technique, tripling when under <num>30%</num> health.</li>
    </ul>
    The effect can be chosen when it is placed.`,
  inputs: {
    bottom: 6,
  },
  delveRoomConfig: trioRoom(soulVisceraPool.id),
  name: 'Avatar of Zhandou Shard',
  variants: [
    {
      title: 'Damage Resistance',
      displayName: tr('Damage Resistance', {}, 'combatStat'),
      icon: drIcon,
      combatBuffs: [
        {
          buff: {
            name: 'Zhandou Damage Resistance',
            icon: drIcon,
            canStack: true,
            stats: {},
            tooltip:
              'Reduce incoming damage by {damageInterceptor.percent} per stack. After each technique lose a stack.',
            damageInterceptorEffects: [
              {
                phase: 'preBarrier',
                damageModifier: {
                  kind: 'reduce',
                  percent: 1,
                  percentScaling: {
                    value: 1,
                    stat: undefined,
                    eqn: '5 * stacks',
                  },
                },
              },
            ],
            stacks: 10,
            afterTechniqueEffects: [
              {
                kind: 'add',
                amount: {
                  value: -1,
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
      icon: critDamIcon,
      combatBuffs: [
        {
          buff: {
            name: 'Zhandou Critical Multiplier',
            icon: critDamIcon,
            canStack: false,
            condition: {
              kind: 'hp',
              percentage: 100,
              mode: 'equal',
            },
            tooltip: 'Only active when your health is full.',
            stats: {
              critmultiplier: {
                value: 150,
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
      title: 'Boost',
      displayName: tr('Boost', {}, 'combatStat'),
      icon: boostIcon,
      combatBuffs: [
        {
          buff: {
            name: 'Zhandou Boost',
            icon: boostIcon,
            canStack: false,
            tooltip:
              'Each time you use a technique, gain a corresponding <name>Zhandou Boost</name>.',
            stats: {},
            stacks: 1,
            triggeredBuffEffects: [
              ...techniqueElements
                .filter((e) => e !== 'none')
                .map(
                  (
                    e,
                  ): {
                    trigger: string;
                    effects: BuffEffect[];
                  } => ({
                    trigger: 'use.' + e,
                    effects: [
                      {
                        kind: 'buffSelf',
                        buff: {
                          name: `${elementToName[e]} Zhandou Boost`,
                          displayName: tr(`${elementToName[e]} Zhandou Boost`),
                          icon: boostIcon,
                          canStack: true,
                          stats: {
                            [`${e}Boost`]: {
                              value: 5,
                              stat: undefined,
                              scaling: 'stacks',
                            },
                          },
                          onRoundEffects: [
                            {
                              kind: 'multiply',
                              amount: {
                                value: -0.5,
                                stat: undefined,
                              },
                            },
                          ],
                          stacks: 1,
                        },
                        amount: {
                          value: 1,
                          stat: undefined,
                        },
                      },
                    ],
                  }),
                ),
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
      icon: regenIcon,
      combatBuffs: [
        {
          buff: {
            name: 'Zhandou Regeneration',
            icon: regenIcon,
            canStack: false,
            stats: {},
            stacks: 1,
            tooltip:
              'Restore <num>+1%</num> <name>Max Health</name> after each technique, tripling when under <num>30%</num> health.',
            beforeTechniqueEffects: [
              {
                kind: 'heal',
                amount: {
                  value: 0.01,
                  stat: 'maxhp',
                },
              },
              {
                kind: 'heal',
                condition: {
                  kind: 'hp',
                  percentage: 30,
                  mode: 'less',
                },
                amount: {
                  value: 0.02,
                  stat: 'maxhp',
                },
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
  stability: -50,
  maxInstances: 1,
  description:
    'There is no cultivator who is a stranger to battling beasts. They are the scourge of the land. Spirit beasts, forming from nothing in a constant stream of ravenous death. Firmament beasts, carried down from the heavens upon fallen stars. And finally Primordial beasts, those creatures that have survived since before recorded history. It is the Primordial beasts that are the most threatening, as they are seemingly designed to inflict the greatest possible harm.',
  icon: drIcon,
  stacks: 1,
  rarity: 'transcendent',
  realm: 'pillarCreation',
};
