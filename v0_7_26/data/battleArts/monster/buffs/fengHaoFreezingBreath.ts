import type { BattleBuff } from '../../../../types/battleArt';
import shell from '../../../../assets/monster/techniques/block1.png';

export const fengHaoFreezingBreath: BattleBuff = {
  name: 'Feng Hao Freezing Breath',
  icon: shell,
  canStack: false,
  stats: { actionSpeed: { value: -25, stat: undefined } },
  duration: { value: 2, stat: undefined },
};
