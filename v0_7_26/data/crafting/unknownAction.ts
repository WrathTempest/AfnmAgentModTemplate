import { CraftingTechnique } from '../../types';

export const unknownAction: CraftingTechnique = {
  name: 'Unknown Action',
  icon: '---',
  poolCost: 0,
  stabilityCost: 10,
  successChance: 0,
  cooldown: 0,
  effects: [],
  type: 'support',
  realm: 'mundane',
  currentCooldown: 0,
};
