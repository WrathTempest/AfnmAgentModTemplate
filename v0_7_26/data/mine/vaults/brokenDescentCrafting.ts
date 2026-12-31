import type { CraftingBuff } from '../../../types/craftingBuff';
import { liftBrakeShoe, liftWardDistributor } from '../../items/treasure/brokenDescentParts';
export const coolingBrakeMetal: CraftingBuff = {
  name: 'Cooling Brake Metal',
  icon: liftBrakeShoe.icon,
  canStack: false,
  stacks: 1,
  stats: undefined,
  effects: [],
  displayLocation: 'avatar',
  sealedMaxStability: true,
  tooltip: 'Maximum Stability always falls by <num>1</num> every action and cannot be restored.',
};
export const leakingWardChannels: CraftingBuff = {
  name: 'Leaking Ward Channels',
  icon: liftWardDistributor.icon,
  canStack: false,
  stacks: 1,
  stats: { qiCostPenalty: { value: 50, stat: undefined } },
  effects: [],
  displayLocation: 'avatar',
};
