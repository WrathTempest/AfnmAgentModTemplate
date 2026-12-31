import type { BattleBuff } from '../../../../types/battleArt';
import icon from '../../../../assets/battleArts/fate/webOfInevitability.png';
export const webOfInevitabilityStatus: BattleBuff = {
  name: 'Web of Inevitability',
  icon,
  canStack: false,
  duration: { value: 6, stat: undefined },
  tooltip:
    'When a linked enemy takes a direct hit, {damage.amount.percent} of that damage is split evenly among the other linked enemies as <name>True Damage</name>, up to {damage.amount.max} total extra damage per hit.',
  targetting: {
    target: 'self',
    named: {
      partners: {
        target: 'linked',
        range: 'far',
        count: Infinity,
        excludeSelected: true,
      },
    },
  },
  triggeredEffects: [
    {
      trigger: 'damageTaken',
      condition: {
        kind: 'condition',
        condition: 'event.direct == 1 && event.amount > 0',
      },
      effects: [
        {
          kind: 'damage',
          targetting: 'partners',
          damageType: 'true',
          amount: {
            value: 0.957,
            stat: undefined,
            eqn: 'event.amount / recipients',
            max: { value: 1.5, stat: 'power', eqn: '1 / recipients' },
          },
        },
      ],
    },
  ],
};
