import { Technique } from '../../../../../types';
import icon from '../../../../../assets/techniques/celestial/eternalCinders.png';
import { sunlight, moonlight, celestialRotation } from '../../celestial';

export const eternalCinders: Technique = {
  name: 'Eternal Cinders',
  icon: icon,
  type: 'celestial',
  realm: 'qiCondensation',
  disableCrystalDrop: true,
  maxInstances: 1,
  requirements: [
    {
      buff: sunlight,
      amount: 1,
    },
  ],
  effects: [
    {
      kind: 'buffTarget',
      buff: {
        name: 'Eternal Cinders',
        icon: icon,
        canStack: true,
        stats: undefined,
        stacks: 1,
        maxStacks: 33,
        tooltip:
          'Increase all incoming damage by <num>+3%</num> per stack up to a maximum of <num>+99%</num>. If at the end of a round no new stacks were gained, remove all stacks.',
        initialState: {
          gainedStack: '1',
        },
        onStackGainEffects: [
          {
            kind: 'setState',
            key: 'gainedStack',
            value: {
              value: 1,
              stat: undefined,
            },
          },
        ],
        onRoundStartEffects: [
          {
            kind: 'setState',
            key: 'gainedStack',
            value: {
              value: 0,
              stat: undefined,
            },
          },
        ],
        damageInterceptorEffects: [
          {
            damageModifier: {
              kind: 'expression',
              expression: 'damage * (1 + 0.05 * stacks)',
            },
            phase: 'preBarrier',
          },
        ],
        onRoundEffects: [
          {
            kind: 'negate',
            condition: {
              kind: 'condition',
              condition: 'gainedStack == 0',
            },
          },
        ],
      },
      amount: {
        value: 1,
        stat: undefined,
      },
    },
    {
      kind: 'convertSelf',
      source: sunlight,
      target: moonlight,
      amount: {
        value: 1,
        stat: undefined,
        scaling: sunlight.name,
      },
      triggerKey: celestialRotation,
    },
  ],
};
