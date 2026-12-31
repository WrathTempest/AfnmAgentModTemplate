import { CraftingTechnique } from '../../types';

import firstPeakIcon from '../../assets/techniques/crafting/firstPeak.png';
import secondPeakIcon from '../../assets/techniques/crafting/secondPeak.png';
import thirdPeakIcon from '../../assets/techniques/crafting/thirdPeak.png';
import fourthPeakIcon from '../../assets/techniques/crafting/fourthPeak.png';
import fifthPeakIcon from '../../assets/techniques/crafting/fifthPeak.png';
import {
  createCompletionUpgradeMap,
  createPerfectionUpgradeMap,
  createPoolUpgradeMap,
  createStabilityUpgradeMap,
  createUpgradeMapSimple,
} from './mastery/createUpgradeMap';

export const firstPeak: CraftingTechnique = {
  name: 'Golden Path: First Peak',
  icon: firstPeakIcon,
  poolCost: 0,
  stabilityCost: 30,
  successChance: 1,
  cooldown: 99999999,
  effects: [
    {
      kind: 'createBuff',
      buff: {
        name: 'Golden Path: First Peak',
        icon: firstPeakIcon,
        canStack: false,
        stats: {},
        onRefine: [
          {
            kind: 'pool',
            amount: {
              value: 7,
              stat: undefined,
              upgradeKey: 'pool',
            },
          },
        ],
        stacks: 1,
        displayLocation: 'none',
        effects: [],
      },
      stacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  type: 'support',
  realm: 'bodyForging',
  currentCooldown: 0,
  upgradeMasteries: {
    pool: createPoolUpgradeMap('pool', 'empowered'),
  },
};

export const secondPeak: CraftingTechnique = {
  name: 'Golden Path: Second Peak',
  icon: secondPeakIcon,
  poolCost: 0,
  stabilityCost: 30,
  successChance: 1,
  cooldown: 99999999,
  effects: [
    {
      kind: 'createBuff',
      buff: {
        name: 'Golden Path: Second Peak',
        icon: secondPeakIcon,
        canStack: false,
        stats: {},
        effects: [],
        onStabilize: [
          {
            kind: 'stability',
            amount: {
              value: 5,
              stat: undefined,
              upgradeKey: 'stability',
            },
          },
        ],
        stacks: 1,
        displayLocation: 'none',
      },
      stacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  type: 'support',
  realm: 'meridianOpening',
  currentCooldown: 0,
  upgradeMasteries: {
    stability: createStabilityUpgradeMap('stability', 'empowered'),
  },
};

export const thirdPeak: CraftingTechnique = {
  name: 'Golden Path: Third Peak',
  icon: thirdPeakIcon,
  poolCost: 0,
  stabilityCost: 30,
  successChance: 1,
  cooldown: 99999999,
  effects: [
    {
      kind: 'createBuff',
      buff: {
        name: 'Golden Path: Third Peak',
        icon: thirdPeakIcon,
        canStack: false,
        stats: {},
        effects: [],
        onSupport: [
          {
            kind: 'perfection',
            amount: {
              value: 1,
              stat: 'control',
              upgradeKey: 'perfection',
            },
          },
        ],
        stacks: 1,
        displayLocation: 'none',
      },
      stacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  type: 'support',
  realm: 'qiCondensation',
  currentCooldown: 0,
  upgradeMasteries: {
    perfection: createPerfectionUpgradeMap('perfection', 'empowered'),
  },
};

export const fourthPeak: CraftingTechnique = {
  name: 'Golden Path: Fourth Peak',
  icon: fourthPeakIcon,
  poolCost: 0,
  stabilityCost: 30,
  successChance: 1,
  cooldown: 99999999,
  effects: [
    {
      kind: 'createBuff',
      buff: {
        name: 'Golden Path: Fourth Peak',
        icon: fourthPeakIcon,
        canStack: false,
        statsTooltip:
          'For every <num>100%</num> you have completed the recipe, gain {control} control.',
        stats: {
          control: {
            value: 0.15,
            stat: 'control',
            eqn: 'floor(completionPercentage / 100)',
            upgradeKey: 'control',
          },
        },
        effects: [],
        onSupport: [],
        stacks: 1,
        displayLocation: 'none',
      },
      stacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  type: 'support',
  realm: 'coreFormation',
  currentCooldown: 0,
  upgradeMasteries: {
    control: createUpgradeMapSimple(
      'control',
      'resplendent',
      'Increase control gained per completed recipe by <num>{change}%</num>.',
      false,
      {
        mundane: undefined,
        qitouched: undefined,
        empowered: undefined,
        resplendent: 0.02,
        incandescent: 0.03,
        transcendent: 0.05,
      },
      (value: number) => value * 100,
    ),
  },
};

export const fifthPeak: CraftingTechnique = {
  name: 'Golden Path: Fifth Peak',
  icon: fifthPeakIcon,
  poolCost: 0,
  stabilityCost: 30,
  successChance: 1,
  cooldown: 99999999,
  effects: [
    {
      kind: 'createBuff',
      buff: {
        name: 'Golden Path: Fifth Peak',
        icon: fifthPeakIcon,
        canStack: false,
        stats: {},
        effects: [],
        onFusion: [
          {
            kind: 'completion',
            amount: {
              value: 1.3,
              stat: 'intensity',
              upgradeKey: 'completion',
            },
          },
        ],
        stacks: 1,
        displayLocation: 'none',
      },
      stacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  type: 'support',
  realm: 'pillarCreation',
  currentCooldown: 0,
  upgradeMasteries: {
    completion: createCompletionUpgradeMap('completion', 'empowered'),
  },
};

export const ninePeaksActions = [firstPeak, secondPeak, thirdPeak, fourthPeak, fifthPeak];
