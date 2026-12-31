import type { BattleBuff } from '../../../../types/battleArt';
import icon from '../../../../assets/battleArts/fate/reckoningBrand.png';

export const reckoningBrandStatus: BattleBuff = {
  name: 'Reckoning Brand',
  icon,
  canStack: false,
  duration: { value: 2, stat: undefined },
  additionalVariables: { damage: 0 },
  targetting: { target: 'self' },
  tooltip:
    'After <num>2s</num>, deal {damage.amount} damage plus {[1].amount.percent} of the damage taken during the countdown, up to {[1].amount.max} extra damage.',
  triggeredEffects: [
    {
      trigger: 'damageTaken',
      condition: {
        kind: 'condition',
        condition: 'event.hostile == 1 && event.amount > 0',
      },
      effects: [
        {
          kind: 'setState',
          status: 'Reckoning Brand',
          key: 'damage',
          mode: 'add',
          value: {
            value: 1,
            stat: undefined,
            eqn: 'event.amount',
          },
        },
      ],
    },
  ],
  intervalEffects: [
    {
      interval: 2,
      once: true,
      effects: [
        { kind: 'damage', amount: { value: 2.26, stat: 'power' } },
        {
          kind: 'damage',
          amount: {
            value: 0.322,
            stat: undefined,
            eqn: 'status.damage',
            max: { value: 1.2, stat: 'power' },
          },
        },
      ],
    },
  ],
};
