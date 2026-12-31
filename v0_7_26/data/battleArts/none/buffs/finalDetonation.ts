import type { BattleBuff } from '../../../../types/battleArt';
import finalDetonationIcon from '../../../../assets/battleArts/none/finalDetonation.png';

export const finalDetonationStatus: BattleBuff = {
  name: 'Final Detonation',
  icon: finalDetonationIcon,

  canStack: false,
  duration: { value: 120, stat: undefined },

  targetting: {
    target: 'self',
    named: {
      nearbyEnemies: {
        target: 'enemy',
        type: 'circle',
        center: 'source',
        range: 'close',
      },
    },
  },
  triggeredEffects: [
    {
      trigger: 'defeated',
      effects: [
        {
          kind: 'removeStatus',
          status: 'Final Detonation',
        },
        {
          kind: 'damage',
          targetting: 'nearbyEnemies',
          amount: { value: 2.25, stat: 'power' },
          damageType: 'normal',
        },
      ],
    },
  ],
};
