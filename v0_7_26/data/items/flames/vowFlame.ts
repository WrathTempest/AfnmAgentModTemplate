import { CraftingBuff, FlameItem } from '../../../types';
import { getCraftingEquipmentStats } from '../../../util/bonusPoolPerRealm';

import icon from '../../../assets/item/flame/Single-ThoughtFlame.png';

const vowOfFusion: CraftingBuff = {
  name: 'Vow of Fusion',
  icon,
  canStack: false,
  maxStacks: 1,
  stats: {
    intensity: { value: 2, stat: 'intensity' },
    control: { value: -0.5, stat: 'control' },
    qiCostPenalty: { value: 20, stat: undefined },
    stabilityCostPenalty: { value: 20, stat: undefined },
  },
  effects: [
    {
      kind: 'completion',
      amount: { value: 0.3, stat: 'intensity' },
    },
  ],
  stacks: 1,
  displayLocation: 'avatar',
};

const vowOfRefine: CraftingBuff = {
  name: 'Vow of Perfection',
  icon,
  canStack: false,
  maxStacks: 1,
  stats: {
    intensity: { value: -0.5, stat: 'intensity' },
    control: { value: 2, stat: 'control' },
    qiCostPenalty: { value: 20, stat: undefined },
    stabilityCostPenalty: { value: 20, stat: undefined },
  },
  effects: [
    {
      kind: 'perfection',
      amount: { value: 0.3, stat: 'control' },
    },
  ],
  stacks: 1,
  displayLocation: 'avatar',
};

const vowOfSupport: CraftingBuff = {
  name: 'Vow of Qi',
  icon,
  canStack: false,
  maxStacks: 1,
  stats: {
    intensity: { value: -0.5, stat: 'intensity' },
    control: { value: -0.5, stat: 'control' },
    qiCostReduction: { value: 20, stat: undefined },
    stabilityCostPenalty: { value: 20, stat: undefined },
  },
  effects: [
    {
      kind: 'pool',
      amount: { value: 3, stat: undefined },
    },
  ],
  stacks: 1,
  displayLocation: 'avatar',
};

const vowOfStabilize: CraftingBuff = {
  name: 'Vow of Stability',
  icon,
  canStack: false,
  maxStacks: 1,
  stats: {
    intensity: { value: -0.5, stat: 'intensity' },
    control: { value: -0.5, stat: 'control' },
    qiCostPenalty: { value: 20, stat: undefined },
    stabilityCostReduction: { value: 20, stat: undefined },
  },
  effects: [
    {
      kind: 'stability',
      amount: { value: 1, stat: undefined },
    },
  ],
  stacks: 1,
  displayLocation: 'avatar',
};

const vowFlameBuff: CraftingBuff = {
  name: 'Single-Thought Flame',
  icon,
  canStack: false,
  tooltip: 'The first action you take determines your <name>Vow</name> for the rest of the craft.',
  stats: undefined,
  effects: [],
  onFusion: [
    {
      kind: 'createBuff',
      buff: vowOfFusion,
      stacks: { value: 1, stat: undefined },
    },
    {
      kind: 'negate',
    },
  ],
  onRefine: [
    {
      kind: 'createBuff',
      buff: vowOfRefine,
      stacks: { value: 1, stat: undefined },
    },
    {
      kind: 'negate',
    },
  ],
  onSupport: [
    {
      kind: 'createBuff',
      buff: vowOfSupport,
      stacks: { value: 1, stat: undefined },
    },
    {
      kind: 'negate',
    },
  ],
  onStabilize: [
    {
      kind: 'createBuff',
      buff: vowOfStabilize,
      stacks: { value: 1, stat: undefined },
    },
    {
      kind: 'negate',
    },
  ],
  stacks: 1,
  displayLocation: 'none',
};

export const vowFlame: FlameItem = {
  kind: 'flame',
  buffs: [{ buff: vowFlameBuff, buffStacks: { value: 1, stat: undefined } }],
  stats: getCraftingEquipmentStats(
    'lifeFlourishing',
    'Late',
    { pool: 0.5, control: 0.5, intensity: 0.5 },
    'flame',
  ),
  name: 'Single-Thought Flame',
  description:
    'Pulled from an echo of a memory of a fragment of a broken soul. Yet, it has manifested into reality at the command of your qi. There is a strange bond between you and the flame, as if its very existence hinges on your soul and its ability to enforce new rules onto reality.',
  icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'lifeFlourishing',
  valueTier: 0,
  hiddenPotential: 5,
};
