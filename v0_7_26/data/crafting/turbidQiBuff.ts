import { CraftingBuff } from '../../types';

import icon from '../../assets/techniques/crafting/wait.png';

/**
 * Turbid Qi: a soft-cap debuff applied after 100 crafting actions, once every 10 actions.
 * Each stack adds 1 flat Qi Pool cost to every crafting action, representing meridians
 * growing sluggish and qi circulation becoming clouded from prolonged exertion.
 */
export const turbidQiBuff: CraftingBuff = {
  name: 'Turbid Qi',
  icon,
  canStack: true,
  stats: {
    poolCostFlat: {
      value: 1,
      stat: undefined,
      scaling: 'stacks',
    },
  },
  tooltip: 'Every <num>3</num> actions, gain a stack.',
  effects: [],
  onFusion: [],
  onRefine: [],
  stacks: 1,
  displayLocation: 'avatar',
};
