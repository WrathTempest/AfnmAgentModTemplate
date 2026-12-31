import { Blessing } from '../../../types';

import icon from '../../../assets/blessing/destructionCycle.png';

export const destructionCycleBlessing: Blessing = {
  buff: {
    name: 'Destruction Cycle',
    icon: icon,
    canStack: true,
    stats: undefined,
    tooltip: `Changes effects based on the phase of the cycle:
    <br/>
    <name>Phase 1</name>: Before each technique, deal {technique.[0].amount} damage.
    <br/>
    <name>Phase 2</name>: Before each technique, deal {technique.[1].amount} damage as <name>Disruption Damage</name>.
    <br/>
    <name>Phase 3</name>: At the start of the round, gain <num>1</num> stack of <name>Power of the Cycle</name>. Before each technique, deal {technique.[2].amount} damage as <name>Corrupt Damage</name>.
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
          name: 'Power of the Cycle',
          icon: icon,
          canStack: true,
          stats: {
            power: {
              value: 0.2,
              stat: 'power',
              scaling: 'stacks',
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
        kind: 'damage',
        condition: {
          kind: 'buff',
          buff: 'self',
          mode: 'equal',
          count: 1,
        },
        amount: {
          value: 0.4,
          stat: 'power',
        },
      },
      {
        kind: 'damage',
        condition: {
          kind: 'buff',
          buff: 'self',
          mode: 'equal',
          count: 2,
        },
        amount: {
          value: 0.7,
          stat: 'power',
        },
        damageType: 'disruption',
      },
      {
        kind: 'damage',
        condition: {
          kind: 'buff',
          buff: 'self',
          mode: 'equal',
          count: 3,
        },
        amount: {
          value: 0.3,
          stat: 'power',
        },
        damageType: 'corrupt',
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
