import type { BattleBuff } from '../../../../types/battleArt';
import shell from '../../../../assets/monster/techniques/block1.png';

export const tianshanCrushingPressure: BattleBuff = {
  name: 'Tianshan Crushing Pressure',
  icon: shell,
  canStack: false,
  stats: { actionSpeed: { value: -25, stat: undefined } },
  duration: { value: 5, stat: undefined },
};
