import type { BattleBuff } from '../../../../types/battleArt';
import fractureIcon from '../../../../assets/techniques/fist/sealMeridian.png';

export const goldenMarrow: BattleBuff = {
  name: 'Golden Marrow',
  icon: fractureIcon,
  school: 'fist',

  canStack: true,

  targetting: {
    target: 'self',
  },
  intervalEffects: [
    {
      interval: 1,
      effects: [
        {
          kind: 'barrier',
          amount: {
            value: 0.015,
            stat: 'power',
            scaling: 'stacks',
            max: { value: 0.15, stat: 'power' },
          },
        },
      ],
    },
  ],
};
