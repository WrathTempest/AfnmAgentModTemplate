import type { BattleBuff } from '../../../../types/battleArt';
import shell from '../../../../assets/monster/techniques/block1.png';

export const shamenSandArmour: BattleBuff = {
  name: 'Shamen Sand Armour',
  icon: shell,
  canStack: false,
  stats: { damageReduction: { value: 17.4, stat: undefined } },
  duration: { value: 4, stat: undefined },
};
