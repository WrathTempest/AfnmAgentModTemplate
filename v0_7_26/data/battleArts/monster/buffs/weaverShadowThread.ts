import type { BattleBuff } from '../../../../types/battleArt';
import shell from '../../../../assets/monster/techniques/block1.png';

export const weaverShadowThread: BattleBuff = {
  name: 'Weaver Shadow Thread',
  icon: shell,
  canStack: true,
  stats: {
    damageReduction: { value: 3.16, stat: undefined, scaling: 'stacks' },
  },
  maxStacks: { value: 8, stat: undefined },
};
