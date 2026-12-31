import type { BattleBuff } from '../../../../types/battleArt';
import fang from '../../../../assets/monster/techniques/attack2.png';

export const shasheCoils: BattleBuff = {
  name: 'Shashe Coils',
  icon: fang,
  canStack: false,
  stats: {
    vulnerability: { value: 10.1, stat: undefined },
    actionSpeed: { value: -6.87, stat: undefined },
  },
  duration: { value: 5, stat: undefined },
};
