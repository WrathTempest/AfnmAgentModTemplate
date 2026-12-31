import type { BattleBuff } from '../../../../types/battleArt';
import icon from '../../../../assets/techniques/scholar/InkBinding.png';

export const shelterScript: BattleBuff = {
  name: 'Jade Ink',
  icon,
  school: 'enlightenment',
  canStack: true,
  targetting: { target: 'self' },
  intervalEffects: [
    {
      interval: 1,
      effects: [
        {
          kind: 'barrier',
          amount: {
            value: 0.0114,
            stat: 'power',
            scaling: 'stacks',
            max: { value: 0.08, stat: 'power' },
          },
        },
      ],
    },
  ],
};
