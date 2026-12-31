import type { BattleBuff } from '../../../../types/battleArt';
import star from '../../../../assets/monster/techniques/meteor.png';

export const weaverLightThread: BattleBuff = {
  name: 'Weaver Light Thread',
  icon: star,
  canStack: true,
  stats: { healingBoost: { value: 4.21, stat: undefined, scaling: 'stacks' } },
  maxStacks: { value: 8, stat: undefined },
};
