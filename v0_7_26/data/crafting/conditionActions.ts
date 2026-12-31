import { CraftingTechnique } from '../../types/craftingTechnique';

import harmoniousRefineIcon from '../../assets/techniques/crafting/harmoniousRefine.png';
import harmoniousStabilizeIcon from '../../assets/techniques/crafting/harmoniousStabilize.png';
import repurposeQiIcon from '../../assets/techniques/crafting/repurposeQi.png';
import siphonQiIcon from '../../assets/techniques/crafting/siphonQi.png';
import harmoniousFusionIcon from '../../assets/techniques/crafting/harmoniousFusion.png';
import brilliantRefineIcon from '../../assets/techniques/crafting/brilliantRefine.png';
import brilliantFusionIcon from '../../assets/techniques/crafting/brilliantFusion.png';
import brilliantRespiteIcon from '../../assets/techniques/crafting/brilliantRespite.png';

import {
  createCompletionUpgradeMap,
  createPerfectionUpgradeMap,
  createPoolUpgradeMap,
  createStabilityUpgradeMap,
  createStacksUpgradeMap,
  createUpgradeMapSimple,
} from './mastery/createUpgradeMap';

export const siphonQi: CraftingTechnique = {
  name: 'Siphon Qi',
  icon: siphonQiIcon,
  poolCost: 0,
  stabilityCost: 5,
  successChance: 1,
  conditionRequirement: 'positive',
  cooldown: 5,
  effects: [
    {
      kind: 'pool',
      amount: {
        value: 30,
        stat: undefined,
        upgradeKey: 'pool',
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

export const repurposeQi: CraftingTechnique = {
  name: 'Repurpose Qi',
  icon: repurposeQiIcon,
  poolCost: 0,
  stabilityCost: 5,
  successChance: 1,
  conditionRequirement: 'negative',
  cooldown: 5,
  effects: [
    {
      kind: 'pool',
      amount: {
        value: 35,
        stat: undefined,
        upgradeKey: 'pool',
      },
    },
  ],
  type: 'support',
  realm: 'meridianOpening',
  currentCooldown: 0,
  upgradeMasteries: {
    pool: createPoolUpgradeMap('pool', 'empowered'),
  },
};

export const harmoniousStabilize: CraftingTechnique = {
  name: 'Harmonious Stabilize',
  icon: harmoniousStabilizeIcon,
  poolCost: 0,
  stabilityCost: 0,
  successChance: 1,
  cooldown: 5,
  conditionRequirement: 'positive',
  noMaxStabilityLoss: true,
  effects: [
    {
      kind: 'stability',
      amount: {
        value: 20,
        stat: undefined,
        upgradeKey: 'stability',
      },
    },
  ],
  currentCooldown: 0,
  type: 'stabilize',
  realm: 'meridianOpening',
  upgradeMasteries: {
    stability: createStabilityUpgradeMap('stability', 'empowered'),
  },
};

export const harmoniousRefine: CraftingTechnique = {
  name: 'Harmonious Refine',
  icon: harmoniousRefineIcon,
  poolCost: 7,
  stabilityCost: 10,
  conditionRequirement: 'positive',
  successChance: 1,
  cooldown: 0,
  effects: [
    {
      kind: 'perfection',
      amount: {
        value: 2,
        stat: 'control',
        upgradeKey: 'perfection',
      },
    },
  ],
  currentCooldown: 0,
  type: 'refine',
  realm: 'bodyForging',
  upgradeMasteries: {
    perfection: createPerfectionUpgradeMap('perfection', 'empowered'),
  },
};

export const harmoniousFusion: CraftingTechnique = {
  name: 'Harmonious Fusion',
  icon: harmoniousFusionIcon,
  poolCost: 7,
  stabilityCost: 10,
  conditionRequirement: 'positive',
  successChance: 1,
  cooldown: 0,
  effects: [
    {
      kind: 'completion',
      amount: {
        value: 2,
        stat: 'intensity',
        upgradeKey: 'completion',
      },
    },
  ],
  currentCooldown: 0,
  type: 'fusion',
  realm: 'bodyForging',
  upgradeMasteries: {
    completion: createCompletionUpgradeMap('completion', 'empowered'),
  },
};

export const brilliantRefine: CraftingTechnique = {
  name: 'Brilliant Refine',
  icon: brilliantRefineIcon,
  poolCost: 20,
  stabilityCost: 5,
  conditionRequirement: 'veryPositive',
  successChance: 1,
  cooldown: 0,
  noMaxStabilityLoss: true,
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
      buff: {
        name: 'Brilliant Refine',
        icon: brilliantRefineIcon,
        canStack: true,
        stats: {
          control: {
            value: 0.3,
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
        displayLocation: 'none',
      },
      stacks: {
        value: 3,
        stat: undefined,
        upgradeKey: 'stacks',
      },
    },
  ],
  currentCooldown: 0,
  type: 'refine',
  realm: 'pillarCreation',
  upgradeMasteries: {
    perfection: createPerfectionUpgradeMap('perfection', 'empowered'),
    buffPower: createUpgradeMapSimple(
      'buffPower',
      'resplendent',
      'Increase control gained by <num>{change}%</num>.',
      false,
      {
        mundane: undefined,
        qitouched: undefined,
        empowered: undefined,
        resplendent: 0.05,
        incandescent: 0.1,
        transcendent: 0.15,
      },
      (value: number) => Math.floor(value * 100),
    ),
    stacks: createStacksUpgradeMap('stacks', 'incandescent', 'Brilliant Refine', 1),
  },
};

export const brilliantFusion: CraftingTechnique = {
  name: 'Brilliant Fusion',
  icon: brilliantFusionIcon,
  poolCost: 20,
  stabilityCost: 5,
  conditionRequirement: 'veryPositive',
  successChance: 1,
  cooldown: 0,
  noMaxStabilityLoss: true,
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
      buff: {
        name: 'Brilliant Fusion',
        icon: brilliantFusionIcon,
        canStack: true,
        stats: {
          intensity: {
            value: 0.3,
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
        displayLocation: 'none',
      },
      stacks: {
        value: 3,
        stat: undefined,
        upgradeKey: 'stacks',
      },
    },
  ],
  currentCooldown: 0,
  type: 'fusion',
  realm: 'coreFormation',
  upgradeMasteries: {
    completion: createCompletionUpgradeMap('completion', 'empowered'),
    buffPower: createUpgradeMapSimple(
      'buffPower',
      'resplendent',
      'Increase intensity gained by <num>{change}%</num>.',
      false,
      {
        mundane: undefined,
        qitouched: undefined,
        empowered: undefined,
        resplendent: 0.05,
        incandescent: 0.1,
        transcendent: 0.15,
      },
      (value: number) => Math.floor(value * 100),
    ),
    stacks: createStacksUpgradeMap('stacks', 'incandescent', 'Brilliant Fusion', 1),
  },
};

export const brilliantRespite: CraftingTechnique = {
  name: 'Brilliant Respite',
  icon: brilliantRespiteIcon,
  poolCost: 0,
  stabilityCost: 15,
  conditionRequirement: 'veryPositive',
  successChance: 1,
  cooldown: 0,
  noMaxStabilityLoss: true,
  effects: [
    {
      kind: 'pool',
      amount: {
        value: 0.2,
        stat: 'maxpool',
        upgradeKey: `poolRestore`,
      },
    },
  ],
  currentCooldown: 0,
  type: 'support',
  realm: 'qiCondensation',
  upgradeMasteries: {
    poolRestore: createUpgradeMapSimple(
      'poolRestore',
      'resplendent',
      'Increase qi pool restored by <num>{change}%</num>.',
      false,
      {
        mundane: undefined,
        qitouched: undefined,
        empowered: undefined,
        resplendent: 0.05,
        incandescent: 0.1,
        transcendent: 0.15,
      },
      (value: number) => Math.floor(value * 100),
    ),
  },
};

export const conditionActions = [
  siphonQi,
  repurposeQi,
  harmoniousStabilize,
  harmoniousRefine,
  harmoniousFusion,
  brilliantRefine,
  brilliantFusion,
  brilliantRespite,
];
