import type { BattleBuff } from '../../../../types/battleArt';
import star from '../../../../assets/monster/techniques/meteor.png';

export const fuyunOrbitingStones: BattleBuff = {
  name: 'Fuyun Orbiting Stones',
  icon: star,
  canStack: true,
  stats: { actionSpeed: { value: 1, stat: undefined, scaling: 'stacks' } },
  maxStacks: { value: 8, stat: undefined },
};
