import type { BattleBuff } from '../../../../types/battleArt';
import icon from '../../../../assets/techniques/omen/GatheringDoom.png';

export const foreboding: BattleBuff = {
  name: 'Foreboding',
  icon,
  school: 'fate',
  canStack: true,
  maxStacks: { value: 10, stat: undefined },
  stats: { damageBoost: { value: 1.5, stat: undefined, scaling: 'stacks' } },
};
