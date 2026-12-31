import { CraftingTechnique } from '../../types/craftingTechnique';
import { createStabilityUpgradeMap } from './mastery/createUpgradeMap';

// Placeholder icon - replace with proper asset
import interlacingStabilizeIcon from '../../assets/techniques/crafting/InterlacingStabilize.png';

export const interlacingStabilize: CraftingTechnique = {
  name: 'Interlacing Stabilize',
  icon: interlacingStabilizeIcon,
  poolCost: 130,
  stabilityCost: 0,
  successChance: 1,
  noMaxStabilityLoss: true,
  cooldown: 15,
  effects: [
    {
      kind: 'stability',
      amount: {
        value: 8,
        stat: undefined,
        upgradeKey: 'stability',
      },
    },
    {
      kind: 'createBuff',
      buff: {
        name: 'Interlacing Stabilize',
        icon: interlacingStabilizeIcon,
        canStack: true,
        stats: undefined,
        tooltip:
          'After every <num>5</num> actions increase stability by {stability.amount}. Can trigger up to <num>3</num> times. On the third trigger increase maximum stability by <num>1</num>.',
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
              kind: 'condition',
              condition: 'stacks == 5 || stacks == 10 || stacks == 15',
            },
            amount: {
              value: 8,
              stat: undefined,
              upgradeKey: 'stability',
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
              value: 1,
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
  realm: 'lifeFlourishing',
  upgradeMasteries: {
    stability: createStabilityUpgradeMap('stability', 'empowered'),
  },
};
