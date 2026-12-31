import type { BattleBuff } from '../../../../types/battleArt';
import venomBurstIcon from '../../../../assets/battleArts/monster/venomBurst.png';

export const venomBurstStatus: BattleBuff = {
  name: 'Venom Burst',
  icon: venomBurstIcon,

  canStack: false,
  duration: { value: 6, stat: undefined },

  targetting: {
    target: 'self',
  },
  intervalEffects: [
    {
      interval: 1,
      effects: [
        {
          kind: 'damage',
          amount: { value: 0.0404, stat: 'power' },
          damageType: 'corrupt',
        },
      ],
    },
  ],
};
