import type { BattleBuff } from '../../../../types/battleArt';
import shell from '../../../../assets/monster/techniques/block1.png';

export const leachongCamouflage: BattleBuff = {
  name: 'Leachong Camouflage',
  icon: shell,
  canStack: false,
  stats: { damageReduction: { value: 6.41, stat: undefined } },
  duration: { value: 4, stat: undefined },
};
