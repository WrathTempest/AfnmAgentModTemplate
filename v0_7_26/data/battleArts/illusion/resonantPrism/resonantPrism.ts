import type { BattleBuff } from '../../../../types/battleArt';
import icon from '../../../../assets/techniques/illusion/FocusedRefraction.png';
export const resonantPrism: BattleBuff = {
  name: 'Resonant Prism',
  icon,
  school: 'illusion',
  canStack: true,
  stats: {
    actionSpeed: {
      value: 0.325,
      stat: undefined,
      scaling: 'stacks',
      max: { value: 20, stat: undefined },
    },
  },
};
