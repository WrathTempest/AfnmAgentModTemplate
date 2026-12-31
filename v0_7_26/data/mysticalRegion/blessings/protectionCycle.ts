import { Blessing } from '../../../types';

import icon from '../../../assets/blessing/protectionCycle.png';

export const protectionCycleBlessing: Blessing = {
  buff: {
    name: 'Protection Cycle',
    icon: icon,
    canStack: true,
    stats: undefined,
    tooltip: `Changes effects based on the phase of the cycle:
    <br/>
    <name>Phase 1</name>: Before each technique, gain {technique.[0].amount} barrier.
    <br/>
    <name>Phase 2</name>: Before each technique, heal {technique.[1].amount} health.
    <br/>
    <name>Phase 3</name>: At the start of the round, gain <num>1</num> stack of <name>Defense of the Cycle</name> and inflict <num>1</num> stack of <name>Weakness of the Cycle</name>.
    <br/>
    <br/>
    At the end of each round, transition to the next phase.`,
    onRoundStartEffects: [
      {
        kind: 'buffSelf',
        condition: {
          kind: 'buff',
          buff: 'self',
          mode: 'equal',
          count: 3,
        },
        buff: {
          name: 'Defense of the Cycle',
          icon: icon,
          canStack: true,
          stats: {
            protection: {
              value: 10,
              stat: undefined,
              scaling: 'stacks',
              max: {
                value: 100,
                stat: undefined,
              },
            },
          },
          stacks: 1,
        },
        amount: {
          value: 1,
          stat: undefined,
        },
      },
      {
        kind: 'buffTarget',
        condition: {
          kind: 'buff',
          buff: 'self',
          mode: 'equal',
          count: 3,
        },
        buff: {
          name: 'Weakness of the Cycle',
          icon: icon,
          canStack: true,
          stats: {
            weakness: {
              value: 3,
              stat: undefined,
              scaling: 'stacks',
              max: {
                value: 60,
                stat: undefined,
              },
            },
          },
          stacks: 1,
        },
        amount: {
          value: 1,
          stat: undefined,
        },
      },
    ],
    beforeTechniqueEffects: [
      {
        kind: 'barrier',
        condition: {
          kind: 'buff',
          buff: 'self',
          mode: 'equal',
          count: 1,
        },
        amount: {
          value: 0.7,
          stat: 'power',
        },
      },
      {
        kind: 'heal',
        condition: {
          kind: 'buff',
          buff: 'self',
          mode: 'equal',
          count: 2,
        },
        amount: {
          value: 0.5,
          stat: 'power',
        },
      },
    ],
    onRoundEffects: [
      {
        kind: 'add',
        condition: {
          kind: 'buff',
          buff: 'self',
          mode: 'less',
          count: 3,
        },
        amount: {
          value: 1,
          stat: undefined,
        },
      },
      {
        kind: 'add',
        condition: {
          kind: 'buff',
          buff: 'self',
          mode: 'equal',
          count: 3,
        },
        amount: {
          value: -2,
          stat: undefined,
        },
      },
    ],
    stacks: 1,
  },
  stacks: 1,
  rarity: 'mundane',
  restriction: 'custom',
};
