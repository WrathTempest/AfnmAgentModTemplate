import type { BattleBuff } from '../../../../types/battleArt';
import shell from '../../../../assets/monster/techniques/block1.png';

export const azuritePressureNetwork: BattleBuff = {
  name: 'Azurite Pressure Network',
  icon: shell,
  canStack: false,
  stats: { actionSpeed: { value: 4.89, stat: undefined } },
  duration: { value: 5, stat: undefined },
};
