import type { BattleBuff } from '../../../../types/battleArt';
import shell from '../../../../assets/monster/techniques/block1.png';

export const boulderImpact: BattleBuff = {
  name: 'Boulder Impact',
  icon: shell,
  canStack: false,
  stats: { actionSpeed: { value: -8.58, stat: undefined } },
  duration: { value: 3, stat: undefined },
};
