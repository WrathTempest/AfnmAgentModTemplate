import type { CraftingBuff } from '../../../types/craftingBuff';
import { tr } from '../../../util/translation';
import { boneglassNeedle, marrowFilter, marrowVessel } from '../../items/treasure/hollowSpineTools';

export const brittleBoneglass: CraftingBuff = {
  name: 'Brittle Boneglass',
  icon: boneglassNeedle.icon,
  canStack: false,
  stats: undefined,
  effects: [],
  stacks: 1,
  displayLocation: 'avatar',
  sealedMaxStability: true,
  tooltip: 'Maximum Stability always falls by <num>1</num> every action and cannot be restored.',
};
const discordantChance = 0.8;
export const unsettledMarrow: CraftingBuff = {
  name: 'Unsettled Marrow',
  icon: marrowFilter.icon,
  canStack: false,
  stats: undefined,
  effects: [],
  stacks: 1,
  displayLocation: 'avatar',
  discordantConditions: discordantChance,
  tooltip: tr(
    'Crafting conditions are <name>Balanced</name> only <num>{balancedChance}%</num> of the time.',
    { balancedChance: Math.round((1 - discordantChance) * 100) },
  ),
};
const lowQiPercent = 25;
const highQiPercent = 75;
const controlLossPercent = 50;
const stabilityPenaltyPercent = 100;
export const vesselPressure: CraftingBuff = {
  name: 'Vessel Pressure',
  icon: marrowVessel.icon,
  canStack: false,
  effects: [],
  stacks: 1,
  displayLocation: 'avatar',
  additionalVariables: { lowQiPercent, highQiPercent, controlLossPercent, stabilityPenaltyPercent },
  stats: {
    control: {
      value: -controlLossPercent / 100,
      stat: 'control',
      eqn: `pool < maxpool * ${lowQiPercent / 100}`,
    },
    stabilityCostPenalty: {
      value: stabilityPenaltyPercent,
      stat: undefined,
      eqn: `pool > maxpool * ${highQiPercent / 100}`,
    },
  },
  statsTooltip: `Control: {control} of base while below <num>${lowQiPercent}%</num> Qi Pool.<br>Stability costs: <num>+${stabilityPenaltyPercent}%</num> while above <num>${highQiPercent}%</num> Qi Pool.`,
};
