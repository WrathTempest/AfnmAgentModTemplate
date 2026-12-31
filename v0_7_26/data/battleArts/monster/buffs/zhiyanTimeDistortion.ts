import type { BattleBuff } from '../../../../types/battleArt';
import shell from '../../../../assets/monster/techniques/block1.png';

export const zhiyanTimeDistortion: BattleBuff = {
  name: 'Zhiyan Time Distortion',
  icon: shell,
  canStack: false,
  stats: { actionSpeed: { value: -5.81, stat: undefined } },
  duration: { value: 5, stat: undefined },
};
