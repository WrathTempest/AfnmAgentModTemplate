import { CraftingTechnique } from '../../types';
import {
  createCompletionUpgradeMap,
  createPerfectionUpgradeMap,
  createStabilityUpgradeMap,
  createStacksUpgradeMap,
  createUpgradeMapSimple,
  createUpgradeMapStepped,
} from './mastery/createUpgradeMap';
import invadeFusion from '../../assets/techniques/crafting/invasiveFusion.png';
import invadeRefine from '../../assets/techniques/crafting/invasiveRefine.png';
import corruptStable from '../../assets/techniques/crafting/corruptedStabilization.png';
import corruptBless from '../../assets/techniques/crafting/corruptedBlessing.png';
import seepingCorrupt from '../../assets/techniques/crafting/seepingCorruption.png';
import temptFusion from '../../assets/techniques/crafting/temptationsFusion.png';
import temptRefine from '../../assets/techniques/crafting/temptationsRefine.png';
import starGrace from '../../assets/techniques/crafting/accursedStarsGrace.png';
import overbearingStable from '../../assets/techniques/crafting/overbearingStabilization.png';

export const invasiveFusion: CraftingTechnique = {
  name: 'Invasive Fusion',
  icon: invadeFusion,
  poolCost: 12,
  stabilityCost: 17,
  successChance: 1,
  cooldown: 0,
  tooltip: `Increase completion by {completion.amount}.<br><num>25%</num> chance to gain <num>3</num> stacks of {buff}.`,
  effects: [
    {
      kind: 'completion',
      amount: {
        value: 3.5,
        stat: 'intensity',
        upgradeKey: 'completion',
      },
    },
    {
      kind: 'createBuff',
      condition: {
        kind: 'chance',
        percentage: 25,
      },
      buff: {
        name: 'Fusion Invasion',
        icon: invadeFusion,
        canStack: true,
        stats: {
          intensity: {
            value: -0.3,
            stat: 'intensity',
            upgradeKey: 'debuffIntensity',
          },
        },
        effects: [
          {
            kind: 'addStack',
            stacks: {
              value: -1,
              stat: undefined,
            },
          },
        ],
        stacks: 1,
        displayLocation: 'avatar',
      },
      stacks: {
        value: 3,
        stat: undefined,
      },
    },
  ],
  type: 'fusion',
  realm: 'meridianOpening',
  currentCooldown: 0,
  upgradeMasteries: {
    completion: createCompletionUpgradeMap('completion', 'empowered'),
    debuffIntensity: createUpgradeMapSimple(
      'debuffIntensity',
      'resplendent',
      'Reduce <name>Fusion Invasion</name> intensity by <num>{change}%</num>.',
      false,
      {
        mundane: 0.02,
        qitouched: 0.04,
        empowered: 0.06,
        resplendent: 0.08,
        incandescent: 0.1,
        transcendent: 0.12,
      },
      (value: number) => Math.floor(value * 100),
    ),
  },
};

export const invasiveRefine: CraftingTechnique = {
  name: 'Invasive Refine',
  icon: invadeRefine,
  poolCost: 12,
  stabilityCost: 17,
  successChance: 1,
  cooldown: 0,
  tooltip: `Increase perfection by {perfection.amount}.<br><num>25%</num> chance to gain <num>3</num> stacks of {buff}.`,
  effects: [
    {
      kind: 'perfection',
      amount: {
        value: 3.5,
        stat: 'control',
        upgradeKey: 'perfection',
      },
    },
    {
      kind: 'createBuff',
      condition: {
        kind: 'chance',
        percentage: 25,
      },
      buff: {
        name: 'Refinement Invasion',
        icon: invadeRefine,
        canStack: true,
        stats: {
          control: {
            value: -0.3,
            stat: 'control',
            upgradeKey: 'debuffControl',
          },
        },
        effects: [
          {
            kind: 'addStack',
            stacks: {
              value: -1,
              stat: undefined,
            },
          },
        ],
        stacks: 1,
        displayLocation: 'avatar',
      },
      stacks: {
        value: 3,
        stat: undefined,
      },
    },
  ],
  type: 'refine',
  realm: 'meridianOpening',
  currentCooldown: 0,
  upgradeMasteries: {
    perfection: createPerfectionUpgradeMap('perfection', 'empowered'),
    debuffControl: createUpgradeMapSimple(
      'debuffControl',
      'resplendent',
      'Reduce <name>Refinement Invasion</name> intensity by <num>{change}%</num>.',
      false,
      {
        mundane: 0.02,
        qitouched: 0.04,
        empowered: 0.06,
        resplendent: 0.08,
        incandescent: 0.1,
        transcendent: 0.12,
      },
      (value: number) => Math.floor(value * 100),
    ),
  },
};

export const corruptedStabilization: CraftingTechnique = {
  name: 'Corrupted Stabilization',
  icon: corruptStable,
  poolCost: 88,
  stabilityCost: 0,
  successChance: 1,
  cooldown: 8,
  upgradeKey: 'stacks',
  noMaxStabilityLoss: true,
  effects: [
    {
      kind: 'createBuff',
      buff: {
        name: 'Corrupted Stabilization',
        icon: corruptStable,
        canStack: true,
        stats: undefined,
        effects: [
          {
            kind: 'addStack',
            stacks: {
              value: -1,
              stat: undefined,
            },
          },
          {
            kind: 'stability',
            condition: {
              kind: 'chance',
              percentage: 75,
            },
            amount: {
              value: 7,
              stat: undefined,
              upgradeKey: 'stability',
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
  realm: 'qiCondensation',
  upgradeMasteries: {
    stacks: createStacksUpgradeMap('stacks', 'resplendent', 'Corrupted Stabilization', 2),
    stability: createStabilityUpgradeMap('stability', 'empowered'),
  },
};

export const corruptedBlessing: CraftingTechnique = {
  name: 'Corrupted Blessing',
  icon: corruptBless,
  poolCost: 11,
  stabilityCost: 5,
  successChance: 1,
  cooldown: 0,
  effects: [
    {
      kind: 'createBuff',
      buff: {
        name: 'Corrupted Blessing',
        icon: corruptBless,
        canStack: true,
        stats: {
          intensity: {
            value: 0.25,
            stat: 'intensity',
            upgradeKey: 'intensity',
          },
          control: {
            value: 0.25,
            stat: 'control',
            upgradeKey: 'control',
          },
        },
        effects: [
          {
            kind: 'addStack',
            stacks: {
              value: -1,
              stat: undefined,
            },
          },
          {
            kind: 'createBuff',
            condition: {
              kind: 'chance',
              percentage: 15,
            },
            buff: {
              name: 'Seeping Corruption',
              icon: seepingCorrupt,
              canStack: true,
              stats: undefined,
              effects: [
                {
                  kind: 'addStack',
                  stacks: {
                    value: -1,
                    stat: undefined,
                  },
                },
                {
                  kind: 'changeToxicity',
                  amount: {
                    value: -10,
                    stat: undefined,
                  },
                },
                {
                  kind: 'stability',
                  amount: {
                    value: -1,
                    stat: undefined,
                  },
                },
              ],
              stacks: 1,
              displayLocation: 'avatar',
            },
            stacks: {
              value: 3,
              stat: undefined,
              upgradeKey: 'debuffStacks',
            },
          },
        ],
        stacks: 1,
        displayLocation: 'avatar',
      },
      stacks: {
        value: 6,
        stat: undefined,
        upgradeKey: 'buffStacks',
      },
    },
  ],
  type: 'support',
  realm: 'qiCondensation',
  currentCooldown: 0,
  upgradeMasteries: {
    buffStacks: createStacksUpgradeMap('buffStacks', 'resplendent', 'Corrupted Blessing', 4),
    debuffStacks: createUpgradeMapStepped(
      'debuffStacks',
      'incandescent',
      `Reduce the <name>Seeping Corruption</name> stacks gained by <num>{change}</num>.`,
      -1,
    ),
    intensity: createUpgradeMapSimple(
      'intensity',
      'resplendent',
      'Increase intensity bonus by <num>{change}%</num>.',
      false,
      {
        mundane: 0.02,
        qitouched: 0.04,
        empowered: 0.06,
        resplendent: 0.08,
        incandescent: 0.1,
        transcendent: 0.12,
      },
      (value: number) => Math.floor(value * 100),
    ),
    control: createUpgradeMapSimple(
      'control',
      'resplendent',
      'Increase control bonus by <num>{change}%</num>.',
      false,
      {
        mundane: 0.02,
        qitouched: 0.04,
        empowered: 0.06,
        resplendent: 0.08,
        incandescent: 0.1,
        transcendent: 0.12,
      },
      (value: number) => Math.floor(value * 100),
    ),
  },
};

export const temptationsFusion: CraftingTechnique = {
  name: 'Tempting Fusion',
  icon: temptFusion,
  poolCost: 6,
  stabilityCost: 8,
  successChance: 1,
  cooldown: 0,
  tooltip: `Gain <num>{completion.amount.value}</num> completion and lose <num>7</num> perfection for every <num>1%</num> of perfection.<br>&nbsp;&nbsp;&#8226;&nbsp;&nbsp;Currently gaining {completion.amount} completion and changing perfection by {perfection.amount}.`,
  effects: [
    {
      kind: 'completion',
      amount: {
        value: 10,
        stat: undefined,
        eqn: 'perfectionPercentage',
        upgradeKey: 'completion',
      },
    },
    {
      kind: 'perfection',
      amount: {
        value: -7,
        stat: undefined,
        eqn: 'perfectionPercentage',
      },
    },
  ],
  type: 'fusion',
  realm: 'coreFormation',
  currentCooldown: 0,
  upgradeMasteries: {
    completion: createUpgradeMapSimple(
      'completion',
      'qitouched',
      'Increase completion ratio by <num>{change}</num>.',
      false,
      {
        mundane: 0.5,
        qitouched: 1,
        empowered: 1.5,
        resplendent: 2,
        incandescent: 2.5,
        transcendent: 3,
      },
      (value: number) => value,
    ),
  },
};

export const temptationsRefine: CraftingTechnique = {
  name: 'Tempting Refine',
  icon: temptRefine,
  poolCost: 6,
  stabilityCost: 8,
  successChance: 1,
  cooldown: 0,
  tooltip: `Gain <num>{perfection.amount.value}</num> perfection and lose <num>7</num> completion for every <num>1%</num> of completion.<br>&nbsp;&nbsp;&#8226;&nbsp;&nbsp;Currently gaining {perfection.amount} perfection and changing completion by {completion.amount}.`,
  effects: [
    {
      kind: 'perfection',
      amount: {
        value: 10,
        stat: undefined,
        eqn: 'completionPercentage',
        upgradeKey: 'perfection',
      },
    },
    {
      kind: 'completion',
      amount: {
        value: -7,
        stat: undefined,
        eqn: 'completionPercentage',
      },
    },
  ],
  type: 'refine',
  realm: 'coreFormation',
  currentCooldown: 0,
  upgradeMasteries: {
    perfection: createUpgradeMapSimple(
      'perfection',
      'qitouched',
      'Increase perfection ratio by <num>{change}</num>.',
      false,
      {
        mundane: 0.5,
        qitouched: 1,
        empowered: 1.5,
        resplendent: 2,
        incandescent: 2.5,
        transcendent: 3,
      },
      (value: number) => value,
    ),
  },
};

export const accursedStarsGrace: CraftingTechnique = {
  name: "Accursed Star's Grace",
  icon: starGrace,
  poolCost: 46,
  stabilityCost: 5,
  successChance: 1,
  cooldown: 0,
  effects: [
    {
      kind: 'createBuff',
      buff: {
        name: 'Accumulated Grace',
        icon: starGrace,
        canStack: true,
        maxStacks: 7,
        tooltip: `On any action gain a stack. If stacks are <num>7</num>, increase completion by {completion.amount} and perfection by {perfection.amount}, then reduce stacks to <num>1</num>.<br>On any action, <num>15%</num> chance to remove all stacks.`,
        stats: {
          intensity: {
            value: 0.1,
            stat: 'intensity',
            upgradeKey: 'buffPower',
          },
          control: {
            value: 0.1,
            stat: 'control',
            upgradeKey: 'buffPower',
          },
        },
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
              count: 7,
              mode: 'equal',
            },
            amount: {
              value: 1.4,
              stat: 'intensity',
              upgradeKey: 'completion',
            },
          },
          {
            kind: 'perfection',
            condition: {
              kind: 'buff',
              buff: 'self',
              count: 7,
              mode: 'equal',
            },
            amount: {
              value: 1.4,
              stat: 'control',
              upgradeKey: 'perfection',
            },
          },
          {
            kind: 'addStack',
            condition: {
              kind: 'buff',
              buff: 'self',
              count: 7,
              mode: 'equal',
            },
            stacks: {
              value: -6,
              stat: undefined,
            },
          },
          {
            kind: 'negate',
            condition: {
              kind: 'chance',
              percentage: 15,
            },
          },
        ],
        stacks: 1,
        displayLocation: 'avatar',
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
    perfection: createPerfectionUpgradeMap('perfection', 'empowered'),
    buffPower: createUpgradeMapSimple(
      'buffPower',
      'resplendent',
      'Increase intensity and control gained by <num>{change}%</num>.',
      false,
      {
        mundane: undefined,
        qitouched: undefined,
        empowered: undefined,
        resplendent: 0.02,
        incandescent: 0.03,
        transcendent: 0.04,
      },
      (value: number) => value * 100,
    ),
  },
};

export const overbearingStabilization: CraftingTechnique = {
  name: 'Overbearing Stabilization',
  icon: overbearingStable,
  poolCost: 30,
  stabilityCost: 0,
  successChance: 1,
  cooldown: 0,
  effects: [
    {
      kind: 'stability',
      amount: {
        value: 40,
        stat: undefined,
        upgradeKey: 'stability',
      },
    },
    {
      kind: 'maxStability',
      condition: {
        kind: 'chance',
        percentage: 15,
      },
      amount: {
        value: -3,
        stat: undefined,
      },
    },
  ],
  type: 'stabilize',
  realm: 'pillarCreation',
  currentCooldown: 0,
  noMaxStabilityLoss: true,
  upgradeMasteries: {
    stability: createStabilityUpgradeMap('stability', 'empowered'),
  },
};

export const starObserverActions = [
  invasiveFusion,
  invasiveRefine,
  corruptedBlessing,
  corruptedStabilization,
  accursedStarsGrace,
  temptationsFusion,
  temptationsRefine,
  overbearingStabilization,
];
