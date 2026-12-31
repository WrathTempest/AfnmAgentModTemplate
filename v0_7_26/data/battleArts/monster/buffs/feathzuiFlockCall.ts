import type { BattleBuff } from '../../../../types/battleArt';
import cry from '../../../../assets/monster/techniques/buff3.png';

export const feathzuiFlockCall: BattleBuff = {
  name: 'Feathzui Flock Call',
  icon: cry,
  canStack: false,
  stats: { actionSpeed: { value: 11.5, stat: undefined } },
  duration: { value: 6, stat: undefined },
};
