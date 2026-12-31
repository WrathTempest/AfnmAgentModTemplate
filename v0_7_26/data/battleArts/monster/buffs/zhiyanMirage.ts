import type { BattleBuff } from '../../../../types/battleArt';
import shell from '../../../../assets/monster/techniques/block1.png';

export const zhiyanMirage: BattleBuff = {
  name: 'Zhiyan Mirage',
  icon: shell,
  canStack: false,
  stats: {
    damageReduction: { value: 4.84, stat: undefined },
    actionSpeed: { value: 2.91, stat: undefined },
  },
  duration: { value: 4, stat: undefined },
};
