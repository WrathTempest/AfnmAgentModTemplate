import type { BattleBuff } from '../../../../types/battleArt';
import shell from '../../../../assets/monster/techniques/block1.png';

export const fengHaoStormScales: BattleBuff = {
  name: 'Feng Hao Storm Scales',
  icon: shell,
  canStack: false,
  stats: { damageReduction: { value: 6.55, stat: undefined } },
  duration: { value: 5, stat: undefined },
};
