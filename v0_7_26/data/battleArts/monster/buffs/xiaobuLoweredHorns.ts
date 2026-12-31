import type { BattleBuff } from '../../../../types/battleArt';
import crush from '../../../../assets/monster/techniques/attackBig3.png';

export const xiaobuLoweredHorns: BattleBuff = {
  name: 'Xiaobu Lowered Horns',
  icon: crush,
  canStack: false,
  stats: { vulnerability: { value: 30, stat: undefined } },
  duration: { value: 3, stat: undefined },
};
