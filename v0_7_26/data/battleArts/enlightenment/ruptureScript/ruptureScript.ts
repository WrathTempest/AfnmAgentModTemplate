import type { BattleBuff } from '../../../../types/battleArt';
import icon from '../../../../assets/techniques/scholar/SanguineFlow.png';

export const ruptureScript: BattleBuff = {
  name: 'Cinnabar Ink',
  icon,
  school: 'enlightenment',
  canStack: true,
  stats: {
    damageBoost: {
      value: 2.57,
      stat: undefined,
      scaling: 'stacks',
      max: { value: 20, stat: undefined },
    },
  },
};
