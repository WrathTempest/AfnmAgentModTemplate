import type { BattleBuff } from '../../../../types/battleArt';
import icon from '../../../../assets/techniques/illusion/Mirrored.png';
export const veilFolds: BattleBuff = {
  name: 'Veil Folds',
  icon,
  school: 'illusion',
  canStack: true,
  stats: {
    damageReduction: {
      value: 1.26,
      stat: undefined,
      scaling: 'stacks',
      max: { value: 20, stat: undefined },
    },
  },
};
