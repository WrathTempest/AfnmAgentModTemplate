import type { BattleBuff } from '../../../../types/battleArt';
import icon from '../../../../assets/techniques/scholar/EmpoweredCalligraphy.png';
import focusIcon from '../../../../assets/techniques/scholar/ApexFocus.png';

export const empowermentScript: BattleBuff = {
  name: 'Gold Ink',
  icon,
  school: 'enlightenment',
  canStack: true,
  stats: {
    actionSpeed: {
      value: 1.92,
      stat: undefined,
      scaling: 'stacks',
      max: { value: 15, stat: undefined },
    },
  },
};

export const guidingFocus: BattleBuff = {
  name: 'Guiding Focus',
  icon: focusIcon,
  canStack: false,
  unique: true,
  duration: { value: 2, stat: undefined },
  stats: { actionSpeed: { value: 10.2, stat: undefined } },
};
