import delayedFusionIcon from '../../assets/techniques/crafting/delayedFusion.png';
import delayedRefineIcon from '../../assets/techniques/crafting/delayedRefine.png';
import suspendedFusionIcon from '../../assets/techniques/crafting/suspendedFusion.png';
import suspendedRefineIcon from '../../assets/techniques/crafting/suspendedRefine.png';
import suspendedStabilizeIcon from '../../assets/techniques/crafting/suspendedStabilize.png';
import cascadingRefineIcon from '../../assets/techniques/crafting/cascadingRefine.png';

import { CraftingTechnique } from '../../types/craftingTechnique';
import {
  createCompletionUpgradeMap,
  createPerfectionUpgradeMap,
  createStabilityUpgradeMap,
} from './mastery/createUpgradeMap';

export const delayedFusion: CraftingTechnique = {
  name: 'Delayed Fusion',
  icon: delayedFusionIcon,
  poolCost: 8,
  stabilityCost: 5,
  successChance: 1,
  noMaxStabilityLoss: true,
  maxStabilityLossTooltip: 'This action delays its maximum stability loss.',
  cooldown: 4,
  effects: [
    {
      kind: 'createBuff',
      buff: {
        name: 'Delayed Fusion',
        icon: delayedFusionIcon,
        canStack: true,
        stats: undefined,
        tooltip:
          'After <num>4</num> actions increase completion by {completion.amount} and lose <num>1</num> maximum stability.',
        effects: [
          {
            kind: 'addStack',
            stacks: {
              value: 1,
              stat: undefined,
            },
          },
          {
            kind: 'completion',
            condition: {
              kind: 'buff',
              buff: 'self',
              count: 4,
              mode: 'more',
            },
            amount: {
              value: 2.2,
              stat: 'intensity',
              upgradeKey: 'completion',
            },
          },
          {
            kind: 'maxStability',
            condition: {
              kind: 'buff',
              buff: 'self',
              count: 4,
              mode: 'more',
            },
            amount: {
              value: -1,
              stat: undefined,
            },
          },
          {
            kind: 'negate',
            condition: {
              kind: 'buff',
              buff: 'self',
              count: 4,
              mode: 'more',
            },
          },
        ],
        onFusion: [],
        onRefine: [],
        stacks: 1,
        baseScaling: 0.6,
        stacksScaling: 0.15,
        displayLocation: 'completionLeft',
      },
      stacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  currentCooldown: 0,
  type: 'fusion',
  realm: 'meridianOpening',
  upgradeMasteries: {
    completion: createCompletionUpgradeMap('completion', 'empowered'),
  },
};

export const delayedRefine: CraftingTechnique = {
  name: 'Delayed Refine',
  icon: delayedRefineIcon,
  poolCost: 18,
  stabilityCost: 5,
  successChance: 1,
  noMaxStabilityLoss: true,
  maxStabilityLossTooltip: 'This action delays its maximum stability loss.',
  cooldown: 4,
  effects: [
    {
      kind: 'createBuff',
      buff: {
        name: 'Delayed Refine',
        icon: delayedRefineIcon,
        canStack: true,
        stats: undefined,
        tooltip:
          'After <num>4</num> actions increase perfection by {perfection.amount} and lose <num>1</num> maximum stability.',
        effects: [
          {
            kind: 'addStack',
            stacks: {
              value: 1,
              stat: undefined,
            },
          },
          {
            kind: 'perfection',
            condition: {
              kind: 'buff',
              buff: 'self',
              count: 4,
              mode: 'more',
            },
            amount: {
              value: 1.5,
              stat: 'control',
              upgradeKey: 'perfection',
            },
          },
          {
            kind: 'maxStability',
            condition: {
              kind: 'buff',
              buff: 'self',
              count: 4,
              mode: 'more',
            },
            amount: {
              value: -1,
              stat: undefined,
            },
          },
          {
            kind: 'negate',
            condition: {
              kind: 'buff',
              buff: 'self',
              count: 4,
              mode: 'more',
            },
          },
        ],
        onFusion: [],
        onRefine: [],
        stacks: 1,
        baseScaling: 0.6,
        stacksScaling: 0.15,
        displayLocation: 'perfectionLeft',
      },
      stacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  currentCooldown: 0,
  type: 'refine',
  realm: 'meridianOpening',
  upgradeMasteries: {
    perfection: createPerfectionUpgradeMap('perfection', 'empowered'),
  },
};

export const suspendedFusion: CraftingTechnique = {
  name: 'Suspended Fusion',
  icon: suspendedFusionIcon,
  poolCost: 12,
  stabilityCost: 5,
  successChance: 1,
  noMaxStabilityLoss: true,
  maxStabilityLossTooltip: 'This action delays its maximum stability loss.',
  cooldown: 8,
  effects: [
    {
      kind: 'createBuff',
      buff: {
        name: 'Suspended Fusion',
        icon: suspendedFusionIcon,
        canStack: true,
        stats: undefined,
        tooltip:
          'After <num>8</num> actions increase completion by {completion.amount} and lose <num>1</num> maximum stability.',
        effects: [
          {
            kind: 'addStack',
            stacks: {
              value: 1,
              stat: undefined,
            },
          },
          {
            kind: 'completion',
            condition: {
              kind: 'buff',
              buff: 'self',
              count: 8,
              mode: 'more',
            },
            amount: {
              value: 3.5,
              stat: 'intensity',
              upgradeKey: 'completion',
            },
          },
          {
            kind: 'maxStability',
            condition: {
              kind: 'buff',
              buff: 'self',
              count: 8,
              mode: 'more',
            },
            amount: {
              value: -1,
              stat: undefined,
            },
          },
          {
            kind: 'negate',
            condition: {
              kind: 'buff',
              buff: 'self',
              count: 8,
              mode: 'more',
            },
          },
        ],
        onFusion: [],
        onRefine: [],
        stacks: 1,
        baseScaling: 0.6,
        stacksScaling: 0.15,
        displayLocation: 'completionLeft',
      },
      stacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  currentCooldown: 0,
  type: 'fusion',
  realm: 'qiCondensation',
  upgradeMasteries: {
    completion: createCompletionUpgradeMap('completion', 'empowered'),
  },
};

export const suspendedRefine: CraftingTechnique = {
  name: 'Suspended Refine',
  icon: suspendedRefineIcon,
  poolCost: 22,
  stabilityCost: 5,
  successChance: 1,
  noMaxStabilityLoss: true,
  maxStabilityLossTooltip: 'This action delays its maximum stability loss.',
  cooldown: 8,
  effects: [
    {
      kind: 'createBuff',
      buff: {
        name: 'Suspended Refine',
        icon: suspendedRefineIcon,
        canStack: true,
        stats: undefined,
        tooltip:
          'After <num>8</num> actions increase perfection by {perfection.amount} and lose <num>1</num> maximum stability.',
        effects: [
          {
            kind: 'addStack',
            stacks: {
              value: 1,
              stat: undefined,
            },
          },
          {
            kind: 'perfection',
            condition: {
              kind: 'buff',
              buff: 'self',
              count: 8,
              mode: 'more',
            },
            amount: {
              value: 3,
              stat: 'control',
              upgradeKey: 'perfection',
            },
          },
          {
            kind: 'maxStability',
            condition: {
              kind: 'buff',
              buff: 'self',
              count: 8,
              mode: 'more',
            },
            amount: {
              value: -1,
              stat: undefined,
            },
          },
          {
            kind: 'negate',
            condition: {
              kind: 'buff',
              buff: 'self',
              count: 8,
              mode: 'more',
            },
          },
        ],
        onFusion: [],
        onRefine: [],
        stacks: 1,
        baseScaling: 0.6,
        stacksScaling: 0.15,
        displayLocation: 'perfectionLeft',
      },
      stacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  currentCooldown: 0,
  type: 'refine',
  realm: 'qiCondensation',
  upgradeMasteries: {
    perfection: createPerfectionUpgradeMap('perfection', 'empowered'),
  },
};

export const suspendedStabilize: CraftingTechnique = {
  name: 'Suspended Stabilize',
  icon: suspendedStabilizeIcon,
  poolCost: 111,
  stabilityCost: 0,
  successChance: 1,
  noMaxStabilityLoss: true,
  cooldown: 8,
  effects: [
    {
      kind: 'createBuff',
      buff: {
        name: 'Suspended Stabilize',
        icon: suspendedStabilizeIcon,
        canStack: true,
        stats: undefined,
        tooltip:
          'After <num>8</num> actions increase stability by {stability.amount} and maximum stability by <num>1</num>.',
        effects: [
          {
            kind: 'addStack',
            stacks: {
              value: 1,
              stat: undefined,
            },
          },
          {
            kind: 'stability',
            condition: {
              kind: 'buff',
              buff: 'self',
              count: 8,
              mode: 'more',
            },
            amount: {
              value: 40,
              stat: undefined,
              upgradeKey: 'stability',
            },
          },
          {
            kind: 'maxStability',
            condition: {
              kind: 'buff',
              buff: 'self',
              count: 8,
              mode: 'more',
            },
            amount: {
              value: 1,
              stat: undefined,
            },
          },
          {
            kind: 'negate',
            condition: {
              kind: 'buff',
              buff: 'self',
              count: 8,
              mode: 'more',
            },
          },
        ],
        onFusion: [],
        onRefine: [],
        stacks: 1,
        baseScaling: 0.6,
        stacksScaling: 0.15,
        displayLocation: 'stabilityLeft',
      },
      stacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  currentCooldown: 0,
  type: 'stabilize',
  realm: 'pillarCreation',
  upgradeMasteries: {
    stability: createStabilityUpgradeMap('stability', 'empowered'),
  },
};

export const cascadingRefine: CraftingTechnique = {
  name: 'Cascading Refine',
  icon: cascadingRefineIcon,
  poolCost: 20,
  stabilityCost: 5,
  successChance: 1,
  noMaxStabilityLoss: true,
  maxStabilityLossTooltip: 'This action delays its maximum stability loss.',
  cooldown: 15,
  effects: [
    {
      kind: 'perfection',
      amount: {
        value: 1,
        stat: 'control',
        upgradeKey: 'perfection',
      },
    },
    {
      kind: 'createBuff',
      buff: {
        name: 'Cascading Refine',
        icon: cascadingRefineIcon,
        canStack: true,
        stats: undefined,
        tooltip:
          'After every <num>5</num> actions increase perfection by {perfection.amount}. Can trigger up to <num>3</num> times. On the third trigger lose <num>1</num> maximum stability.',
        effects: [
          {
            kind: 'addStack',
            stacks: {
              value: 1,
              stat: undefined,
            },
          },
          {
            kind: 'perfection',
            condition: {
              kind: 'condition',
              condition: 'stacks == 5 || stacks == 10 || stacks == 15',
            },
            amount: {
              value: 1,
              stat: 'control',
              upgradeKey: 'perfection',
            },
          },
          {
            kind: 'maxStability',
            condition: {
              kind: 'buff',
              buff: 'self',
              count: 15,
              mode: 'more',
            },
            amount: {
              value: -1,
              stat: undefined,
            },
          },
          {
            kind: 'negate',
            condition: {
              kind: 'buff',
              buff: 'self',
              count: 15,
              mode: 'more',
            },
          },
        ],
        onFusion: [],
        onRefine: [],
        stacks: 1,
        baseScaling: 0.6,
        stacksScaling: 0.15,
        displayLocation: 'perfectionLeft',
      },
      stacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  currentCooldown: 0,
  type: 'refine',
  realm: 'pillarCreation',
  upgradeMasteries: {
    perfection: createPerfectionUpgradeMap('perfection', 'empowered'),
  },
};

export const delayActions = [
  delayedFusion,
  delayedRefine,
  suspendedFusion,
  suspendedRefine,
  suspendedStabilize,
  cascadingRefine,
];
