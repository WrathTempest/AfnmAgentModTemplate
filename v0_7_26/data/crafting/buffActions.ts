import { CraftingTechnique } from '../../types/craftingTechnique';

import empowerIntensityIcon from '../../assets/techniques/crafting/empowerIntensity.png';
import skillfulManipulationIcon from '../../assets/techniques/crafting/skillfulManipulation.png';
import resourcefulManipulationIcon from '../../assets/techniques/crafting/resourcefulManipulation.png';
import striveForPerfectionIcon from '../../assets/techniques/crafting/falseRefine.png';
import empowerControlIcon from '../../assets/techniques/crafting/empowerControl.png';
import falseFusionIcon from '../../assets/techniques/crafting/falseFusion.png';
import fusionEnlightenmentIcon from '../../assets/techniques/crafting/fusionEnlightenment.png';
import refineEnlightenmentIcon from '../../assets/techniques/crafting/refineEnlightenment.png';
import gentleReengergisationIcon from '../../assets/techniques/crafting/gentleReenergisation.png';
import {
  createCompletionUpgradeMap,
  createPerfectionUpgradeMap,
  createPoolUpgradeMap,
  createStacksUpgradeMap,
  createUpgradeMapSimple,
} from './mastery/createUpgradeMap';

export const empowerIntensity: CraftingTechnique = {
  name: 'Empower Intensity',
  icon: empowerIntensityIcon,
  poolCost: 18,
  stabilityCost: 10,
  successChance: 1,
  cooldown: 6,
  upgradeKey: 'stacks',
  effects: [
    {
      kind: 'createBuff',
      buff: {
        name: 'Empower Intensity',
        icon: empowerIntensityIcon,
        canStack: true,
        stats: {
          intensity: {
            value: 0.5,
            stat: 'intensity',
            upgradeKey: 'buffPower',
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
        onFusion: [],
        onRefine: [],
        stacks: 1,
        displayLocation: 'completionRight',
      },
      stacks: {
        value: 6,
        stat: undefined,
        upgradeKey: 'stacks',
      },
    },
  ],
  type: 'support',
  realm: 'qiCondensation',
  currentCooldown: 0,
  upgradeMasteries: {
    stacks: createStacksUpgradeMap('stacks', 'resplendent', 'Empower Intensity', 2),
    buffPower: createUpgradeMapSimple(
      'buffPower',
      'resplendent',
      'Increase intensity gained by <num>{change}%</num>.',
      false,
      {
        mundane: 0.05,
        qitouched: 0.1,
        empowered: 0.15,
        resplendent: 0.2,
        incandescent: 0.25,
        transcendent: 0.3,
      },
      (value: number) => Math.floor(value * 100),
    ),
  },
};

export const empowerControl: CraftingTechnique = {
  name: 'Empower Control',
  icon: empowerControlIcon,
  poolCost: 18,
  stabilityCost: 10,
  successChance: 1,
  cooldown: 6,
  upgradeKey: 'stacks',
  effects: [
    {
      kind: 'createBuff',
      buff: {
        name: 'Empower Control',
        icon: empowerControlIcon,
        canStack: true,
        stats: {
          control: {
            value: 0.5,
            stat: 'control',
            upgradeKey: 'buffPower',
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
        onFusion: [],
        onRefine: [],
        stacks: 1,
        displayLocation: 'perfectionRight',
      },
      stacks: {
        value: 6,
        stat: undefined,
        upgradeKey: 'stacks',
      },
    },
  ],
  type: 'support',
  realm: 'qiCondensation',
  currentCooldown: 0,
  upgradeMasteries: {
    stacks: createStacksUpgradeMap('stacks', 'resplendent', 'Empower Control', 2),
    buffPower: createUpgradeMapSimple(
      'buffPower',
      'resplendent',
      'Increase control gained by <num>{change}%</num>.',
      false,
      {
        mundane: 0.05,
        qitouched: 0.1,
        empowered: 0.15,
        resplendent: 0.2,
        incandescent: 0.25,
        transcendent: 0.3,
      },
      (value: number) => Math.floor(value * 100),
    ),
  },
};

export const falseFusion: CraftingTechnique = {
  name: 'False Fusion',
  icon: falseFusionIcon,
  displayName: 'Strive for Completion',
  poolCost: 50,
  stabilityCost: 10,
  successChance: 1,
  cooldown: 9999999,
  effects: [
    {
      kind: 'createBuff',
      buff: {
        name: 'Strive for Completion',
        icon: falseFusionIcon,
        canStack: true,
        stats: {
          intensity: {
            value: 1,
            stat: 'intensity',
            eqn: 'completion > maxcompletion',
            upgradeKey: 'buffPower',
          },
        },
        tooltip: 'Only applies if the craft is over <num>100%</num> completed.',
        effects: [],
        onFusion: [],
        onRefine: [],
        stacks: 1,
        displayLocation: 'completionRight',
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
    buffPower: createUpgradeMapSimple(
      'buffPower',
      'resplendent',
      'Increase intensity gained by <num>{change}%</num>.',
      false,
      {
        mundane: 0.1,
        qitouched: 0.2,
        empowered: 0.3,
        resplendent: 0.4,
        incandescent: 0.5,
        transcendent: 0.6,
      },
      (value: number) => Math.floor(value * 100),
    ),
  },
};

export const skillfulManipulation: CraftingTechnique = {
  name: 'Skillful Manipulation',
  icon: skillfulManipulationIcon,
  poolCost: 50,
  stabilityCost: 10,
  successChance: 1,
  cooldown: 10,
  upgradeKey: 'stacks',
  effects: [
    {
      kind: 'createBuff',
      buff: {
        name: 'Skillful Manipulation',
        icon: skillfulManipulationIcon,
        canStack: true,
        stats: {
          stabilityCostReduction: {
            value: 25,
            stat: undefined,
            upgradeKey: 'buffPower',
          },
        },
        effects: [],
        tooltip: 'On fusion and refine actions lose a stack.',
        onFusion: [
          {
            kind: 'addStack',
            stacks: {
              value: -1,
              stat: undefined,
            },
          },
        ],
        onRefine: [
          {
            kind: 'addStack',
            stacks: {
              value: -1,
              stat: undefined,
            },
          },
        ],
        stacks: 1,
        displayLocation: 'stabilityRight',
      },
      stacks: {
        value: 10,
        stat: undefined,
        upgradeKey: 'stacks',
      },
    },
  ],
  type: 'support',
  realm: 'coreFormation',
  currentCooldown: 0,
  upgradeMasteries: {
    stacks: createStacksUpgradeMap('stacks', 'resplendent', 'Skillful Manipulation', 4),
    buffPower: createUpgradeMapSimple(
      'buffPower',
      'resplendent',
      'Increase <name>Stability Cost Reduction</name> by <num>{change}%</num>.',
      false,
      {
        mundane: undefined,
        qitouched: undefined,
        empowered: undefined,
        resplendent: 5,
        incandescent: 10,
        transcendent: 15,
      },
      (value: number) => Math.floor(value),
    ),
  },
};

export const resourcefulManipulation: CraftingTechnique = {
  name: 'Resourceful Manipulation',
  icon: resourcefulManipulationIcon,
  poolCost: 56,
  stabilityCost: 10,
  successChance: 1,
  cooldown: 10,
  upgradeKey: 'stacks',
  effects: [
    {
      kind: 'createBuff',
      buff: {
        name: 'Resourceful Manipulation',
        icon: resourcefulManipulationIcon,
        canStack: true,
        stats: {
          qiCostReduction: {
            value: 25,
            stat: undefined,
            upgradeKey: 'buffPower',
          },
        },
        effects: [],
        tooltip: 'On fusion and refine actions lose a stack.',
        onFusion: [
          {
            kind: 'addStack',
            stacks: {
              value: -1,
              stat: undefined,
            },
          },
        ],
        onRefine: [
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
        value: 10,
        stat: undefined,
        upgradeKey: 'stacks',
      },
    },
  ],
  type: 'support',
  realm: 'coreFormation',
  currentCooldown: 0,
  upgradeMasteries: {
    stacks: createStacksUpgradeMap('stacks', 'resplendent', 'Resourceful Manipulation', 4),
    buffPower: createUpgradeMapSimple(
      'buffPower',
      'resplendent',
      'Increase <name>Qi Cost Reduction</name> by <num>{change}%</num>.',
      false,
      {
        mundane: undefined,
        qitouched: undefined,
        empowered: undefined,
        resplendent: 5,
        incandescent: 10,
        transcendent: 15,
      },
      (value: number) => Math.floor(value),
    ),
  },
};

export const striveForPerfection: CraftingTechnique = {
  name: 'Strive for Perfection',
  icon: striveForPerfectionIcon,
  poolCost: 60,
  stabilityCost: 10,
  successChance: 1,
  cooldown: 9999999,
  effects: [
    {
      kind: 'createBuff',
      buff: {
        name: 'Strive for Perfection',
        icon: striveForPerfectionIcon,
        canStack: true,
        stats: {
          control: {
            value: 1,
            stat: 'control',
            eqn: 'perfection > maxperfection',
            upgradeKey: 'buffPower',
          },
        },
        tooltip: 'Only applies if the craft is over <num>100%</num> perfected.',
        effects: [],
        onFusion: [],
        onRefine: [],
        stacks: 1,
        displayLocation: 'perfectionRight',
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
    buffPower: createUpgradeMapSimple(
      'buffPower',
      'resplendent',
      'Increase control gained by <num>{change}%</num>.',
      false,
      {
        mundane: 0.1,
        qitouched: 0.2,
        empowered: 0.3,
        resplendent: 0.4,
        incandescent: 0.5,
        transcendent: 0.6,
      },
      (value: number) => Math.floor(value * 100),
    ),
  },
};

export const fusionEnlightenment: CraftingTechnique = {
  name: 'Fusion Enlightenment',
  icon: fusionEnlightenmentIcon,
  poolCost: 25,
  stabilityCost: 8,
  successChance: 1,
  cooldown: 0,
  effects: [
    {
      kind: 'createBuff',
      buff: {
        name: 'Fusion Enlightenment',
        icon: fusionEnlightenmentIcon,
        canStack: true,
        stats: undefined,
        effects: [],
        onFusion: [
          {
            kind: 'perfection',
            amount: {
              value: 0.75,
              stat: 'control',
              upgradeKey: 'perfection',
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
        onRefine: [],
        stacks: 1,
        displayLocation: 'perfectionRight',
      },
      stacks: {
        value: 6,
        stat: undefined,
        upgradeKey: 'stacks',
      },
    },
  ],
  type: 'support',
  realm: 'pillarCreation',
  currentCooldown: 0,
  upgradeMasteries: {
    stacks: createStacksUpgradeMap('stacks', 'resplendent', 'Fusion Enlightenment', 3),
    perfection: createPerfectionUpgradeMap('perfection', 'empowered'),
  },
};

export const refiningEnlightenment: CraftingTechnique = {
  name: 'Refine Enlightenment',
  icon: refineEnlightenmentIcon,
  poolCost: 25,
  stabilityCost: 8,
  successChance: 1,
  cooldown: 0,
  effects: [
    {
      kind: 'createBuff',
      buff: {
        name: 'Refine Enlightenment',
        icon: refineEnlightenmentIcon,
        canStack: true,
        stats: undefined,
        effects: [],
        onFusion: [],
        onRefine: [
          {
            kind: 'completion',
            amount: {
              value: 0.75,
              stat: 'intensity',
              upgradeKey: 'completion',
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
        stacks: 1,
        displayLocation: 'completionRight',
      },
      stacks: {
        value: 6,
        stat: undefined,
        upgradeKey: 'stacks',
      },
    },
  ],
  type: 'support',
  realm: 'pillarCreation',
  currentCooldown: 0,
  upgradeMasteries: {
    stacks: createStacksUpgradeMap('stacks', 'resplendent', 'Refine Enlightenment', 3),
    completion: createCompletionUpgradeMap('completion', 'empowered'),
  },
};

export const gentleReengergisation: CraftingTechnique = {
  name: 'Gentle Re-energisation',
  icon: gentleReengergisationIcon,
  poolCost: 0,
  stabilityCost: 10,
  successChance: 1,
  cooldown: 10,
  upgradeKey: 'stacks',
  effects: [
    {
      kind: 'createBuff',
      buff: {
        name: 'Gentle Re-energisation',
        icon: gentleReengergisationIcon,
        canStack: true,
        stats: undefined,
        effects: [
          {
            kind: 'pool',
            amount: {
              value: 5,
              stat: undefined,
              upgradeKey: 'pool',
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
        stacks: 10,
        displayLocation: 'none',
      },
      stacks: {
        value: 10,
        stat: undefined,
        upgradeKey: 'stacks',
      },
    },
  ],
  type: 'support',
  realm: 'pillarCreation',
  currentCooldown: 0,
  upgradeMasteries: {
    stacks: createStacksUpgradeMap('stacks', 'resplendent', 'Gentle Re-energisation', 5),
    pool: createPoolUpgradeMap('pool', 'empowered'),
  },
};

export const buffActions = [
  empowerIntensity,
  empowerControl,
  skillfulManipulation,
  resourcefulManipulation,
  striveForPerfection,
  falseFusion,
  fusionEnlightenment,
  refiningEnlightenment,
  gentleReengergisation,
];
