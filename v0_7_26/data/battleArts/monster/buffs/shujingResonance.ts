import type { BattleBuff } from '../../../../types/battleArt';
import star from '../../../../assets/monster/techniques/meteor.png';

export const shujingResonance: BattleBuff = {
  name: 'Shujing Resonance',
  icon: star,
  canStack: true,
  stats: { damageReduction: { value: 3, stat: undefined, scaling: 'stacks' } },
  maxStacks: { value: 8, stat: undefined },
};
