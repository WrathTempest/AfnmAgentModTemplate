import type { BattleBuff } from '../../../../types/battleArt';
import shell from '../../../../assets/monster/techniques/block1.png';

export const yumaoDivinePlumage: BattleBuff = {
  name: 'Yumao Divine Plumage',
  icon: shell,
  canStack: true,
  stats: {
    damageReduction: {
      value: 4,
      stat: undefined,
      scaling: 'stacks',
      max: { value: 28, stat: undefined },
    },
  },
  maxStacks: { value: 8, stat: undefined },
};
