import type { BattleBuff } from '../../../../types/battleArt';
import fire from '../../../../assets/monster/techniques/buff9.png';

export const azuriteFurnaceHeat: BattleBuff = {
  name: 'Azurite Furnace Heat',
  icon: fire,
  canStack: true,
  stats: { actionSpeed: { value: 1, stat: undefined, scaling: 'stacks' } },
  maxStacks: { value: 8, stat: undefined },
};
