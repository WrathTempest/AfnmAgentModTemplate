import { CraftingTechnique } from '../../types';

import icon from '../../assets/techniques/crafting/wait.png';

export const waitAction: CraftingTechnique = {
  name: 'Wait',
  icon,
  poolCost: 0,
  noQiCost: true,
  stabilityCost: 10,
  successChance: 1,
  cooldown: 0,
  tooltip: 'Let the crafting process advance. Has no other effects.',
  effects: [],
  type: 'support',
  realm: 'mundane',
  currentCooldown: 0,
  masteryKindPools: ['stability'],
};
