import type { BattleBuff } from '../../../../types/battleArt';
import cry from '../../../../assets/monster/techniques/buff3.png';

export const caojingFury: BattleBuff = {
  name: 'Caojing Fury',
  icon: cry,
  canStack: true,
  stats: { actionSpeed: { value: 3, stat: undefined, scaling: 'stacks' } },
  maxStacks: { value: 8, stat: undefined },
};
