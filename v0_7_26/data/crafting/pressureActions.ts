import { CraftingBuff, CraftingTechnique } from '../../types';

import compoundingPressureIcon from '../../assets/techniques/crafting/compoundingPressure.png';
import rapidReleaseIcon from '../../assets/techniques/crafting/rapidRelease.png';
import pressurizedForgingIcon from '../../assets/techniques/crafting/pressurizedForging.png';
import highPressureForgingIcon from '../../assets/techniques/crafting/highPressureForging.png';
import explosiveReleaseIcon from '../../assets/techniques/crafting/explosiveRelease.png';
import forgeCompressionIcon from '../../assets/techniques/crafting/ForgeCompression.png';
import explosiveChargeIcon from '../../assets/techniques/crafting/ExplosiveCharge.png';
import {
  createCompletionUpgradeMap,
  createPerfectionUpgradeMap,
  createStabilityUpgradeMap,
  createStacksUpgradeMap,
  createUpgradeMapSimple,
} from './mastery/createUpgradeMap';

export const compoundingPressure: CraftingBuff = {
  name: 'Pressure',
  icon: compoundingPressureIcon,
  canStack: true,
  stats: {
    stabilityCostPenalty: {
      value: 40,
      stat: undefined,
    },
    control: {
      value: 0.05,
      stat: 'control',
      scaling: 'stacks',
    },
    intensity: {
      value: 0.05,
      stat: 'intensity',
      scaling: 'stacks',
    },
  },
  effects: [],
  onFusion: [
    {
      kind: 'addStack',
      stacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  onRefine: [],
  stacks: 1,
  displayLocation: 'avatar',
};

export const rapidRelease: CraftingTechnique = {
  name: 'Rapid Release',
  icon: rapidReleaseIcon,
  poolCost: 0,
  stabilityCost: 0,
  successChance: 1,
  cooldown: 0,
  buffRequirement: {
    buff: compoundingPressure,
    amount: 1,
  },
  noMaxStabilityLoss: true,
  tooltip:
    'Restore Stability by {stability.amount} per stack and maximum stability by <num>10</num>. Then, remove all {buff}.',
  effects: [
    {
      kind: 'stability',
      amount: {
        value: 4,
        stat: undefined,
        scaling: compoundingPressure.name,
        upgradeKey: 'stability',
      },
    },
    {
      kind: 'consumeBuff',
      buff: compoundingPressure,
      stacks: {
        value: 1,
        stat: undefined,
        scaling: compoundingPressure.name,
      },
    },
    {
      kind: 'maxStability',
      amount: {
        value: 10,
        stat: undefined,
      },
    },
  ],
  type: 'stabilize',
  realm: 'coreFormation',
  currentCooldown: 0,
  upgradeMasteries: {
    stability: createStabilityUpgradeMap('stability', 'empowered'),
  },
};

export const pressurizedForging: CraftingTechnique = {
  name: 'Pressurized Forging',
  icon: pressurizedForgingIcon,
  poolCost: 20,
  stabilityCost: 8,
  successChance: 1,
  cooldown: 0,
  buffRequirement: {
    buff: compoundingPressure,
    amount: 1,
  },
  tooltip:
    'Increase completion by {completion.amount} and perfection by {perfection.amount} and gain <num>1</num> additional stack of {buff}.',
  effects: [
    {
      kind: 'completion',
      amount: {
        value: 0.65,
        stat: 'intensity',
        upgradeKey: 'completion',
      },
    },
    {
      kind: 'perfection',
      amount: {
        value: 0.45,
        stat: 'control',
        upgradeKey: 'perfection',
      },
    },
    {
      kind: 'createBuff',
      buff: compoundingPressure,
      stacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  type: 'fusion',
  realm: 'coreFormation',
  currentCooldown: 0,
  upgradeMasteries: {
    completion: createCompletionUpgradeMap('completion', 'empowered'),
    perfection: createPerfectionUpgradeMap('perfection', 'empowered'),
  },
};

export const highPressureForging: CraftingTechnique = {
  name: 'High Pressure Forging',
  icon: highPressureForgingIcon,
  poolCost: 30,
  stabilityCost: 5,
  successChance: 1,
  cooldown: 16,
  buffRequirement: {
    buff: compoundingPressure,
    amount: 1,
  },
  tooltip: 'Gain {createBuff.stacks} of {buff}.',
  effects: [
    {
      kind: 'createBuff',
      buff: {
        name: 'High Pressure Forging',
        icon: highPressureForgingIcon,
        canStack: true,
        stats: {
          successChanceBonus: {
            value: 0.01,
            stat: undefined,
            scaling: compoundingPressure.name,
            upgradeKey: 'successBonus',
          },
          critchance: {
            value: 1,
            stat: undefined,
            scaling: compoundingPressure.name,
            upgradeKey: 'critChance',
          },
        },
        tooltip:
          'Lose <num>1</num> stack on any action.<br>Removed if there is no <name>Pressure</name>.',
        effects: [
          {
            kind: 'addStack',
            stacks: {
              value: -1,
              stat: undefined,
            },
          },
          {
            kind: 'negate',
            condition: {
              kind: 'buff',
              buff: compoundingPressure,
              mode: 'equal',
              count: 0,
            },
          },
        ],
        onFusion: [],
        onRefine: [],
        stacks: 1,
        displayLocation: 'none',
      },
      stacks: {
        value: 9,
        stat: undefined,
        upgradeKey: 'stacks',
      },
    },
  ],
  type: 'support',
  realm: 'coreFormation',
  currentCooldown: 0,
  upgradeMasteries: {
    stacks: createStacksUpgradeMap('stacks', 'resplendent', 'High Pressure Forging', 5),
    successBonus: createUpgradeMapSimple(
      'successBonus',
      'incandescent',
      'Increase success chance bonus by <num>{change}%</num> per pressure stack.',
      false,
      {
        mundane: undefined,
        qitouched: undefined,
        empowered: undefined,
        resplendent: undefined,
        incandescent: 0.005,
        transcendent: 0.0075,
      },
      (value: number) => value * 100,
    ),
    critChance: createUpgradeMapSimple(
      'critChance',
      'resplendent',
      'Increase critical chance by <num>{change}%</num> per pressure stack.',
      false,
      {
        mundane: undefined,
        qitouched: undefined,
        empowered: undefined,
        resplendent: 1,
        incandescent: 1.5,
        transcendent: 2,
      },
    ),
  },
};

export const explosiveChargeBuff: CraftingBuff = {
  name: 'Explosive Charge',
  icon: explosiveChargeIcon,
  canStack: true,
  stats: undefined,
  tooltip:
    'Each stack increases the completion and perfection from <name>Explosive Release</name> by <num>10%</num>.',
  effects: [],
  onFusion: [],
  onRefine: [],
  stacks: 1,
  displayLocation: 'avatar',
};

export const explosiveRelease: CraftingTechnique = {
  name: 'Explosive Release',
  icon: explosiveReleaseIcon,
  poolCost: 55,
  stabilityCost: 0,
  successChance: 1,
  cooldown: 0,
  buffRequirement: {
    buff: compoundingPressure,
    amount: 1,
  },
  tooltip:
    'Increase completion by {completion.amount} and perfection by {perfection.amount} per stack. Then, remove all {buff} and consume all remaining stability.',
  effects: [
    {
      kind: 'completion',
      amount: {
        value: 0.65,
        stat: 'intensity',
        scaling: compoundingPressure.name,
        customScaling: {
          multiplier: 0.1,
          scaling: explosiveChargeBuff.name,
        },
        upgradeKey: 'completion',
      },
    },
    {
      kind: 'perfection',
      amount: {
        value: 0.65,
        stat: 'control',
        scaling: compoundingPressure.name,
        customScaling: {
          multiplier: 0.1,
          scaling: explosiveChargeBuff.name,
        },
        upgradeKey: 'perfection',
      },
    },
    {
      kind: 'consumeBuff',
      buff: compoundingPressure,
      stacks: {
        value: 1,
        stat: undefined,
        scaling: compoundingPressure.name,
      },
    },
    {
      kind: 'stability',
      amount: {
        value: -100,
        stat: undefined,
        scaling: 'stability',
      },
    },
  ],
  type: 'support',
  realm: 'coreFormation',
  currentCooldown: 0,
  upgradeMasteries: {
    completion: createCompletionUpgradeMap('completion', 'empowered'),
    perfection: createPerfectionUpgradeMap('perfection', 'empowered'),
  },
};

const forgeCompressionBuff: CraftingBuff = {
  name: 'Forge Compression',
  icon: forgeCompressionIcon,
  canStack: true,
  stats: undefined,
  tooltip:
    'Any time you gain {createBuff.buff} gain {createBuff.amount} more and increase completion by {completion.amount}.<br>On any action lose a stack.<br>Removed if you have no {createBuff.buff}.',
  effects: [
    {
      kind: 'negate',
      condition: {
        kind: 'buff',
        buff: compoundingPressure,
        mode: 'equal',
        count: 0,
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
  triggeredEffects: [
    {
      trigger: `stackGained.${compoundingPressure.name}`,
      effects: [
        {
          kind: 'createBuff',
          buff: compoundingPressure,
          stacks: {
            value: 1,
            stat: undefined,
            upgradeKey: 'pressureStacks',
          },
        },
        {
          kind: 'completion',
          amount: {
            value: 0.3,
            stat: 'intensity',
            upgradeKey: 'completion',
          },
        },
      ],
    },
  ],
  onFusion: [],
  onRefine: [],
  stacks: 1,
  displayLocation: 'avatar',
};

export const forgeCompression: CraftingTechnique = {
  name: 'Forge Compression',
  icon: forgeCompressionIcon,
  poolCost: 50,
  stabilityCost: 8,
  successChance: 1,
  cooldown: 10,
  buffRequirement: {
    buff: compoundingPressure,
    amount: 1,
  },
  effects: [
    {
      kind: 'createBuff',
      buff: forgeCompressionBuff,
      stacks: {
        value: 5,
        stat: undefined,
        upgradeKey: 'stacks',
      },
    },
  ],
  type: 'support',
  realm: 'lifeFlourishing',
  currentCooldown: 0,
  upgradeMasteries: {
    stacks: createStacksUpgradeMap('stacks', 'resplendent', 'Forge Compression', 2),
    pressureStacks: createUpgradeMapSimple(
      'pressureStacks',
      'incandescent',
      `Increase the <name>Pressure</name> stacks gained by <num>{change}</num>.`,
      false,
      {
        mundane: undefined,
        qitouched: undefined,
        empowered: undefined,
        resplendent: undefined,
        incandescent: undefined,
        transcendent: 1,
      },
    ),
    completion: createCompletionUpgradeMap('completion', 'empowered'),
  },
};

export const explosiveCharge: CraftingTechnique = {
  name: 'Explosive Charge',
  icon: explosiveChargeIcon,
  poolCost: 25,
  stabilityCost: 8,
  successChance: 1,
  cooldown: 1,
  buffRequirement: {
    buff: compoundingPressure,
    amount: 1,
  },
  effects: [
    {
      kind: 'createBuff',
      buff: explosiveChargeBuff,
      stacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  type: 'support',
  realm: 'lifeFlourishing',
  currentCooldown: 0,
};

export const inducingPressure: CraftingTechnique = {
  name: 'Inducing Pressure',
  icon: compoundingPressureIcon,
  poolCost: 18,
  stabilityCost: 0,
  successChance: 1,
  cooldown: 9999999,
  showCreatesBuff: true,
  effects: [
    {
      kind: 'createBuff',
      buff: compoundingPressure,
      stacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  type: 'support',
  realm: 'coreFormation',
  currentCooldown: 0,
};

export const pressureActions = [
  rapidRelease,
  pressurizedForging,
  highPressureForging,
  explosiveRelease,
  inducingPressure,
  forgeCompression,
  explosiveCharge,
];
