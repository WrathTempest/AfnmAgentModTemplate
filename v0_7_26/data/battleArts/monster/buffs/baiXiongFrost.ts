import type { BattleBuff } from '../../../../types/battleArt';
import shell from '../../../../assets/monster/techniques/block1.png';

export const baiXiongFrost: BattleBuff = {
  name: 'Bai Xiong Frost',
  icon: shell,
  canStack: false,
  stats: { actionSpeed: { value: -15.8, stat: undefined } },
  duration: { value: 4, stat: undefined },
};
