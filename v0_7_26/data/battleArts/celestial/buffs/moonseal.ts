import type { BattleBuff } from '../../../../types/battleArt';
import icon from '../../../../assets/battleArts/celestial/nightweavingRay.png';
export const moonseal: BattleBuff = {
  name: 'Moonseal',
  icon,
  canStack: true,
  maxStacks: { value: 5, stat: undefined },
  duration: { value: 4, stat: undefined },
  stats: { weakness: { value: 3, stat: undefined, scaling: 'stacks' } },
};
