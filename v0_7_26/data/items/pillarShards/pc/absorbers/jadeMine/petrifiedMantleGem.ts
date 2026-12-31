import { Buff, PillarShardItem } from '../../../../../../types';
import { flag } from '../../../../../../util/flag';
import { blessingSelectRoom } from '../../../../../soulShardDelve/roomDefs/blessingSelectRoom';
import iconAsset from '../../../../../../assets/item/pillarShard/PetrifiedMantleGem.png';

const guardianBuff: Buff = {
  name: 'Petrified Mantle',
  icon: iconAsset,
  canStack: false,
  stats: {},
  stacks: 1,
  guardianIntercept: {
    percent: { value: 30, stat: undefined },
    maxHp: {
      value: 1,
      stat: 'maxhp',
    },
  },
  combatImage: {
    position: 'guardian',
    image: iconAsset,
  },
};

export const petrifiedMantleGem: PillarShardItem = {
  kind: 'pillar_shard',
  tooltip: `At the start of combat, gain a <name>Petrified Mantle</name> with <num>100%</num> of your max health as health that intercepts <num>30%</num> damage. If it is destroyed, it is resummoned at the start of the round after <num>3</num> rounds.`,
  inputs: {
    bottom: 6,
  },
  delveRoomConfig: blessingSelectRoom(),
  name: 'Petrified Mantle Gem',
  variants: [
    {
      title: 'Petrified Mantle Gem',
      icon: iconAsset,
      combatBuffs: [
        {
          buff: {
            name: 'Petrified Mantle Gem',
            icon: iconAsset,
            canStack: true,
            stats: {},
            stacks: 1,
            tooltip: `At the start of combat, gain {buffSelf.buff}. If it is destroyed, it is resummoned at the start of the round after <num>3</num> rounds.`,
            initialState: {
              createCounter: '3',
            },
            onRoundStartEffects: [
              {
                kind: 'setState',
                key: 'createCounter',
                condition: {
                  kind: 'condition',
                  condition: `${flag(guardianBuff.name)} == 1`,
                },
                value: {
                  value: 0,
                  stat: undefined,
                },
              },
              {
                kind: 'setState',
                key: 'createCounter',
                condition: {
                  kind: 'condition',
                  condition: `${flag(guardianBuff.name)} == 0`,
                },
                value: {
                  value: 1,
                  stat: undefined,
                  eqn: 'createCounter + 1',
                },
              },
              {
                kind: 'buffSelf',
                condition: {
                  kind: 'condition',
                  condition: `${flag(guardianBuff.name)} == 0 && createCounter >= 3`,
                },
                buff: guardianBuff,
                amount: {
                  value: 1,
                  stat: undefined,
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
    'The bloom of the Yu Mai mine taints all those who delve its depths. An insidious, persistent infection that slowly transmutes the qi of anything it touches into a dense jade-like substance. What this means for a cultivator is stagnation, and then eventual death. It is only by rushing through the realms, keeping ahead of the infection, that its effects can be suppressed. This is why the Jade Serpent sect members are always straining to find faster ways to advance, the consequences of such haste forgotten in the face of the corruption snapping at their heels.',
  icon: iconAsset,
  stacks: 1,
  rarity: 'transcendent',
  realm: 'pillarCreation',
};
