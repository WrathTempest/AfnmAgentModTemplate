import type { BattleBuff } from '../../../../types/battleArt';
import icon from '../../../../assets/techniques/omen/FateThread.png';

export const fateThreads: BattleBuff = {
  name: 'Fate Threads',
  icon,
  school: 'fate',
  canStack: true,
  maxStacks: { value: 10, stat: undefined },
  stats: {
    damageReduction: { value: 0.638, stat: undefined, scaling: 'stacks' },
  },
};
