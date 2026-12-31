import type { BattleBuff } from '../../../../types/battleArt';
import cry from '../../../../assets/monster/techniques/buff3.png';

export const xuanBianScreech: BattleBuff = {
  name: 'Xuan Bian Screech',
  icon: cry,
  canStack: false,
  stats: { weakness: { value: 12.9, stat: undefined } },
  duration: { value: 5, stat: undefined },
};
