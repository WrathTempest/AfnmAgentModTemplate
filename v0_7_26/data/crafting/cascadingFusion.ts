import { CraftingTechnique } from '../../types/craftingTechnique';
import { createCompletionUpgradeMap } from './mastery/createUpgradeMap';

// Placeholder icon - replace with proper asset
import cascadingFusionIcon from '../../assets/techniques/crafting/CascadingFusion.png';

export const cascadingFusion: CraftingTechnique = {
  name: 'Cascading Fusion',
  icon: cascadingFusionIcon,
  poolCost: 25,
  stabilityCost: 5,
  successChance: 1,
  noMaxStabilityLoss: true,
  maxStabilityLossTooltip: 'This action delays its maximum stability loss.',
  cooldown: 15,
  effects: [
    {
      kind: 'completion',
      amount: {
        value: 1.5,
        stat: 'intensity',
        upgradeKey: 'completion',
      },
    },
    {
      kind: 'createBuff',
      buff: {
        name: 'Cascading Fusion',
        icon: cascadingFusionIcon,
        canStack: true,
        stats: undefined,
        tooltip:
          'After every <num>5</num> actions increase completion by {completion.amount}. Can trigger up to <num>3</num> times. On the third trigger lose <num>1</num> maximum stability.',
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
              kind: 'condition',
              condition: 'stacks == 5 || stacks == 10 || stacks == 15',
            },
            amount: {
              value: 1.5,
              stat: 'intensity',
              upgradeKey: 'completion',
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
  realm: 'lifeFlourishing',
  upgradeMasteries: {
    completion: createCompletionUpgradeMap('completion', 'empowered'),
  },
};
