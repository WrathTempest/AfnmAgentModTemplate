import type { BattleBuff } from '../../../../types/battleArt';
import sacrificialRendIcon from '../../../../assets/battleArts/blood/sacrificialRend.png';

export const vitalReserve: BattleBuff = {
  name: 'Vital Reserve',
  icon: sacrificialRendIcon,
  school: 'blood',

  canStack: true,

  targetting: { target: 'self' },
  intervalEffects: [
    {
      interval: 1,
      effects: [
        {
          kind: 'heal',
          amount: {
            value: 0.0212,
            stat: 'power',
            scaling: 'stacks',
            max: { value: 0.025, stat: 'maxhp' },
          },
        },
      ],
    },
  ],
};
