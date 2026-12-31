import type { BattleBuff } from '../../../../types/battleArt';
import shell from '../../../../assets/monster/techniques/block1.png';

export const keshuShelteringShell: BattleBuff = {
  name: 'Keshu Sheltering Shell',
  icon: shell,
  canStack: false,
  stats: { damageReduction: { value: 10.7, stat: undefined } },
  duration: { value: 4, stat: undefined },
};
