import type { BattleBuff } from '../../../../types/battleArt';
import crush from '../../../../assets/monster/techniques/attackBig3.png';

export const shunyiOverextended: BattleBuff = {
  name: 'Shunyi Overextended',
  icon: crush,
  canStack: false,
  stats: { vulnerability: { value: 35, stat: undefined } },
  duration: { value: 3, stat: undefined },
};
