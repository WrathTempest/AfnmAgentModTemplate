import type { BattleBuff } from '../../../../types/battleArt';
import icon from '../../../../assets/battleArts/fate/finalReckoning.png';
export const finalReckoningStatus: BattleBuff = {
  name: 'Final Reckoning',
  icon,
  canStack: false,
  duration: { value: 3, stat: undefined },
  additionalVariables: { damage: 0 },
  tooltip:
    'After <num>3s</num>, each marked enemy takes {damage.amount} damage plus {[1].amount.percent} of the total direct damage taken by the marked group during the countdown, up to {[1].amount.max} extra damage each.',
  targetting: { target: 'self' },
  triggeredEffects: [
    {
      trigger: 'directHitTaken',
      effects: [
        {
          kind: 'setState',
          status: 'Final Reckoning',
          key: 'damage',
          mode: 'add',
          value: { value: 1, stat: undefined, eqn: 'event.amount' },
        },
      ],
    },
  ],
  intervalEffects: [
    {
      interval: 3,
      once: true,
      effects: [
        {
          kind: 'damage',
          amount: { value: 4.44, stat: 'power' },
        },
        {
          kind: 'damage',
          amount: {
            value: 0.444,
            stat: undefined,
            eqn: 'status.damage',
            max: { value: 3, stat: 'power' },
          },
        },
      ],
    },
  ],
};
