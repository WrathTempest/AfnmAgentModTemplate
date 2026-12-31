import { Technique } from '../../../../../types';

import icon from '../../../../../assets/techniques/none/DarkResonance.png';
import { shadowSickness } from '../../../../mine/shadowSickness';

// Accumulator. Every technique you spend feeds an internal count of gathered dark.
// At the end of the round it discharges as a flurry of shadow strikes, one per
// technique used that round, then disperses. Pays you for a dense, busy stance, on
// a round-end rhythm distinct from Devour's per-hit climb.
export const darkResonance: Technique = {
  name: 'Dark Resonance',
  icon,
  type: 'none',
  noneType: 'Shadow',
  realm: 'lifeFlourishing',
  effects: [
    {
      kind: 'buffSelf',
      buff: shadowSickness,
      amount: {
        value: 3,
        stat: undefined,
      },
    },
    {
      kind: 'buffSelf',
      buff: {
        name: 'Dark Resonance',
        icon,
        canStack: true,
        stats: undefined,
        tooltip: `Each time you take <name>Corrupt Damage</name>, gain {buffSelf.amount} of {buffSelf.buff}. At the end of each round lose a stack.`,
        triggeredBuffEffects: [
          {
            trigger: 'takeDamage-corrupt',
            effects: [
              {
                kind: 'buffSelf',
                buff: {
                  name: 'Dark Cacophony',
                  icon: icon,
                  canStack: true,
                  stats: undefined,
                  stacks: 1,
                  onRoundEffects: [
                    {
                      kind: 'damage',
                      amount: {
                        value: 0.3,
                        stat: 'power',
                        scaling: 'stacks',
                      },
                    },
                    {
                      kind: 'negate',
                    },
                  ],
                },
                amount: { value: 1, stat: undefined },
              },
            ],
          },
        ],
        onRoundEffects: [
          {
            kind: 'add',
            amount: {
              value: -1,
              stat: undefined,
            },
          },
        ],
        stacks: 1,
      },
      amount: { value: 3, stat: undefined },
    },
  ],
};
