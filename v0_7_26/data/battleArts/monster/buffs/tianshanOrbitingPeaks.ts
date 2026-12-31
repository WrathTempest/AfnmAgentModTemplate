import type { BattleBuff } from '../../../../types/battleArt';
import crush from '../../../../assets/monster/techniques/attackBig3.png';

export const tianshanOrbitingPeaks: BattleBuff = {
  name: 'Tianshan Orbiting Peaks',
  icon: crush,
  canStack: true,
  stats: { damageBoost: { value: 4, stat: undefined, scaling: 'stacks' } },
  maxStacks: { value: 8, stat: undefined },
};
