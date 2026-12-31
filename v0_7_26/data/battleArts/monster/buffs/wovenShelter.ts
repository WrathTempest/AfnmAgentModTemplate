import type { BattleBuff } from '../../../../types/battleArt';
import shell from '../../../../assets/monster/techniques/block1.png';

export const wovenShelter: BattleBuff = {
  name: 'Woven Shelter',
  icon: shell,
  canStack: false,
  stats: { damageReduction: { value: 11.1, stat: undefined } },
  duration: { value: 5, stat: undefined },
};
