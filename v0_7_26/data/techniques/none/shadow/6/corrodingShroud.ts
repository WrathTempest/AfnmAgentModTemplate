import { Buff, Technique } from '../../../../../types';
import { ShadowBuffType, shadowReprieve, shadowSickness } from '../../../../mine/shadowSickness';

import icon from '../../../../../assets/techniques/none/CorrodingShroud.png';

// Not mitigation, smoothing. The shroud catches each blow and, instead of letting
// it land all at once, defers it onto you as Corroding: one stack per 1% of your
// max health absorbed, each stack bled back later as a slice of corrupt damage. You
// turn a spike you could not survive into a drip you can, and the corruption it
// leaves on you is fuel the rest of the school feeds on.
const corroding: Buff = {
  name: 'Corroding',
  icon,
  canStack: true,
  stats: undefined,
  allowMultipleInstances: true,
  buffType: ShadowBuffType,
  tooltip: `After each technique, take {damageSelf.amount} <name>Corrupt Damage</name> and lose a stack.`,
  afterTechniqueEffects: [
    {
      kind: 'damageSelf',
      condition: { kind: 'buff', buff: shadowReprieve, mode: 'less', count: 1, hideBuff: true },
      // Keep the eqn in the tooltip so the per-instance `damage` state shows
      // the actual slice (absorbed / 9), not the base value of 1. issue #9845.
      amount: { value: 1, stat: undefined, eqn: 'damage', keepEqnForTooltip: true },
      damageType: 'corrupt',
    },
    {
      kind: 'add',
      amount: { value: -1, stat: undefined },
    },
  ],
  stacks: 1,
};

export const corrodingShroud: Technique = {
  name: 'Corroding Shroud',
  icon,
  type: 'none',
  noneType: 'Shadow',
  realm: 'lifeFlourishing',
  costs: [
    {
      buff: shadowSickness,
      amount: 1,
    },
  ],
  effects: [
    {
      kind: 'buffSelf',
      buff: {
        name: 'Corroding Shroud',
        icon,
        canStack: true,
        stats: undefined,
        tooltip: `Absorb <num>30%</num> of incoming damage and defer it over the next <num>9</num> techniques as <name>Corrupt Damage</name>. Stops absorbing damage while <num>9</num> or more instances of deferred damage are active. At the end of each round lose a stack.`,
        onRoundEffects: [
          {
            kind: 'add',
            amount: {
              value: -1,
              stat: undefined,
            },
          },
        ],
        damageInterceptorEffects: [
          {
            trigger: { kind: 'condition', condition: 'instances_Corroding < 9' },
            damageModifier: { kind: 'reduce', percent: 30 },
            damageTypes: ['normal'],
            effects: [
              {
                kind: 'buffSelf',
                buff: corroding,
                hideBuff: true,
                initialState: {
                  damage: {
                    value: 1 / 9,
                    stat: undefined,
                    eqn: 'absorbed',
                  },
                },
                amount: {
                  value: 9,
                  stat: undefined,
                },
              },
            ],
          },
        ],
        stacks: 1,
      },
      amount: { value: 3, stat: undefined },
    },
  ],
};
