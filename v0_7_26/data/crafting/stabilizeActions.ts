import { CraftingTechnique } from '../../types/craftingTechnique';

import gentleStabilizeIcon from '../../assets/techniques/crafting/gentleStabilize.png';
import { createStabilityUpgradeMap, createStacksUpgradeMap } from './mastery/createUpgradeMap';

export const gentleStabilize: CraftingTechnique = {
  name: 'Gentle Stabilize',
  icon: gentleStabilizeIcon,
  poolCost: 96,
  stabilityCost: 0,
  successChance: 1,
  cooldown: 8,
  upgradeKey: 'stacks',
  noMaxStabilityLoss: true,
  effects: [
    {
      kind: 'createBuff',
      buff: {
        name: 'Gentle Stabilize',
        icon: gentleStabilizeIcon,
        canStack: true,
        stats: undefined,
        effects: [
          {
            kind: 'stability',
            amount: {
              value: 5,
              stat: undefined,
              upgradeKey: 'stability',
            },
          },
          {
            kind: 'addStack',
            stacks: {
              value: -1,
              stat: undefined,
            },
          },
        ],
        onFusion: [],
        onRefine: [],
        stacks: 1,
        displayLocation: 'stabilityLeft',
      },
      stacks: {
        value: 8,
        stat: undefined,
        upgradeKey: 'stacks',
      },
    },
  ],
  currentCooldown: 0,
  type: 'stabilize',
  realm: 'meridianOpening',
  upgradeMasteries: {
    stacks: createStacksUpgradeMap('stacks', 'resplendent', 'Gentle Stabilize', 2),
    stability: createStabilityUpgradeMap('stability', 'empowered'),
  },
};

export const stabilizeActions = [gentleStabilize];
