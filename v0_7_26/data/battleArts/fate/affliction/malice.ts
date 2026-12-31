import type { BattleBuff } from '../../../../types/battleArt';
import icon from '../../../../assets/techniques/omen/UnleashOmens.png';

export const malice: BattleBuff = {
  name: 'Malice',
  icon,
  school: 'fate',
  canStack: true,
  maxStacks: { value: 10, stat: undefined },
  stats: { actionSpeed: { value: 1.5, stat: undefined, scaling: 'stacks' } },
};
