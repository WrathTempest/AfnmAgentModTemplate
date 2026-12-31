import { Technique } from '../../../../types';
import { amplificationType, bloodCorruption } from '../blood';

import icon from '../../../../assets/techniques/blood/ScarletAmplification.png';

export const scarletAmplification: Technique = {
  vfxPriority: 'featured',
  name: 'Scarlet Amplification',
  displayName: 'Temporal Amplification',
  icon: icon,
  type: 'blood',
  realm: 'lifeFlourishing',
  maxInstances: 1,
  effects: [
    {
      kind: 'damageSelf',
      amount: {
        value: 0.9,
        stat: 'maxhp',
      },
      damageType: 'true',
    },
    {
      kind: 'buffSelf',
      buff: {
        name: 'Temporal Amplification',
        icon: icon,
        canStack: false,
        stats: {},
        stacks: 1,
        buffType: amplificationType,
        initialState: {
          stored: '0',
        },
        tooltip:
          'Reduce all incoming damage by <num>30%</num>. At the end of each round, take damage equal to <num>half</num> of the damage reduced this round this way.',
        stateTooltip: 'Current damage: <num>{stored}</num>',
        damageInterceptorEffects: [
          {
            damageModifier: {
              kind: 'reduce',
              percent: 30,
            },
            effects: [
              {
                kind: 'setState',
                key: 'stored',
                value: {
                  value: 1,
                  stat: undefined,
                  eqn: 'stored + absorbed * 0.5',
                },
              },
            ],
          },
        ],
        onRoundEffects: [
          {
            kind: 'damageSelf',
            amount: {
              value: 1,
              stat: undefined,
              eqn: 'stored',
            },
          },
          {
            kind: 'setState',
            key: 'stored',
            value: {
              value: 0,
              stat: undefined,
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
      kind: 'buffSelf',
      buff: bloodCorruption,
      amount: {
        value: 10,
        stat: undefined,
      },
    },
  ],
};
