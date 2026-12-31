import { CraftingTechnique } from '../../types';

import harmoniousEmpowermentIcon from '../../assets/techniques/crafting/harmoniousEmpowerment.png';
import harmoniousPrecisionIcon from '../../assets/techniques/crafting/harmoniousPrecision.png';
import harmoniousExpansionIcon from '../../assets/techniques/crafting/harmoniousExpansion.png';
import harmoniousResilienceIcon from '../../assets/techniques/crafting/harmoniousResilience.png';
import harmoniousSacrificeIcon from '../../assets/techniques/crafting/harmoniousSacrifice.png';
import { createUpgradeMapSimple } from './mastery/createUpgradeMap';

export const harmoniousEmpowerment: CraftingTechnique = {
  name: 'Harmonious Empowerment',
  icon: harmoniousEmpowermentIcon,
  poolCost: 30,
  stabilityCost: 10,
  successChance: 1,
  conditionRequirement: 'positive',
  cooldown: 0,
  effects: [
    {
      kind: 'createBuff',
      buff: {
        name: 'Harmonious Empowerment',
        icon: harmoniousEmpowermentIcon,
        canStack: true,
        stats: {
          intensity: {
            value: 0.1,
            stat: 'intensity',
            scaling: 'stacks',
            upgradeKey: 'intensity',
          },
          control: {
            value: 0.1,
            stat: 'control',
            scaling: 'stacks',
            upgradeKey: 'control',
          },
        },
        effects: [],
        onFusion: [],
        onRefine: [],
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
    intensity: createUpgradeMapSimple(
      'intensity',
      'resplendent',
      'Increase intensity bonus by <num>{change}%</num>.',
      false,
      {
        mundane: 0.01,
        qitouched: 0.02,
        empowered: 0.03,
        resplendent: 0.04,
        incandescent: 0.05,
        transcendent: 0.06,
      },
      (value: number) => Math.floor(value * 100),
    ),
    control: createUpgradeMapSimple(
      'control',
      'resplendent',
      'Increase control bonus by <num>{change}%</num>.',
      false,
      {
        mundane: 0.01,
        qitouched: 0.02,
        empowered: 0.03,
        resplendent: 0.04,
        incandescent: 0.05,
        transcendent: 0.06,
      },
      (value: number) => Math.floor(value * 100),
    ),
  },
};

export const harmoniousPrecision: CraftingTechnique = {
  name: 'Harmonious Precision',
  icon: harmoniousPrecisionIcon,
  poolCost: 40,
  stabilityCost: 10,
  successChance: 1,
  conditionRequirement: 'positive',
  cooldown: 0,
  effects: [
    {
      kind: 'createBuff',
      buff: {
        name: 'Harmonious Precision',
        icon: harmoniousPrecisionIcon,
        canStack: true,
        stats: {
          successChanceBonus: {
            value: 0.05,
            stat: undefined,
            scaling: 'stacks',
            upgradeKey: 'successChanceBonus',
          },
          critchance: {
            value: 5,
            stat: undefined,
            scaling: 'stacks',
            upgradeKey: 'critchance',
          },
        },
        effects: [],
        onFusion: [],
        onRefine: [],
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
    successChanceBonus: createUpgradeMapSimple(
      'successChanceBonus',
      'resplendent',
      'Increase success chance bonus by <num>{change}%</num>.',
      false,
      {
        mundane: undefined,
        qitouched: undefined,
        empowered: undefined,
        resplendent: 0.01,
        incandescent: 0.02,
        transcendent: 0.03,
      },
      (value: number) => Math.floor(value * 100),
    ),
    critchance: createUpgradeMapSimple(
      'critchance',
      'resplendent',
      'Increase crit chance bonus by <num>{change}%</num>.',
      false,
      {
        mundane: 0.5,
        qitouched: 1,
        empowered: 1.5,
        resplendent: 2,
        incandescent: 2.5,
        transcendent: 3,
      },
      (value: number) => Math.floor(value),
    ),
  },
};

export const harmoniousExpansion: CraftingTechnique = {
  name: 'Harmonious Expansion',
  icon: harmoniousExpansionIcon,
  poolCost: 35,
  stabilityCost: 10,
  successChance: 1,
  conditionRequirement: 'positive',
  cooldown: 0,
  disableAtMaxStacks: true,
  effects: [
    {
      kind: 'createBuff',
      buff: {
        name: 'Harmonious Expansion',
        icon: harmoniousExpansionIcon,
        canStack: true,
        maxStacks: 10,
        statsTooltip: `Max Qi Pool: {maxpool} per stack, up to <num>10</num> stacks.
        <br/>
        Qi Cost Reduction: <num>5%</num> per stack, up to <num>10</num> stacks.`,
        stats: {
          maxpool: {
            value: 0.05,
            stat: 'maxpool',
            scaling: 'stacks',
            upgradeKey: 'maxPool',
          },
          qiCostReduction: {
            value: 1,
            stat: undefined,
            eqn: 'stacks * 5',
          },
        },
        effects: [],
        onFusion: [],
        onRefine: [],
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
    maxPool: createUpgradeMapSimple(
      'maxPool',
      'resplendent',
      'Increase maximum Qi Pool gained per stack by <num>{change}%</num>.',
      false,
      {
        mundane: undefined,
        qitouched: undefined,
        empowered: undefined,
        resplendent: 0.01,
        incandescent: 0.02,
        transcendent: 0.03,
      },
      (value: number) => value * 100,
    ),
  },
};

export const harmoniousResilience: CraftingTechnique = {
  name: 'Harmonious Resilience',
  icon: harmoniousResilienceIcon,
  poolCost: 30,
  stabilityCost: 10,
  successChance: 1,
  conditionRequirement: 'positive',
  cooldown: 0,
  effects: [
    {
      kind: 'createBuff',
      buff: {
        name: 'Harmonious Resilience',
        icon: harmoniousResilienceIcon,
        canStack: true,
        stats: {
          resistance: {
            value: 5,
            stat: undefined,
            scaling: 'stacks',
            upgradeKey: 'resistance',
          },
          itemEffectiveness: {
            value: 5,
            stat: undefined,
            scaling: 'stacks',
            upgradeKey: 'itemEffectiveness',
          },
        },
        effects: [],
        onFusion: [],
        onRefine: [],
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
    resistance: createUpgradeMapSimple(
      'resistance',
      'resplendent',
      'Increase resistance bonus by <num>{change}%</num>.',
      false,
      {
        mundane: undefined,
        qitouched: undefined,
        empowered: undefined,
        resplendent: 1,
        incandescent: 2,
        transcendent: 3,
      },
      (value: number) => value,
    ),
    itemEffectiveness: createUpgradeMapSimple(
      'itemEffectiveness',
      'resplendent',
      'Increase item effectiveness bonus by <num>{change}%</num>.',
      false,
      {
        mundane: undefined,
        qitouched: undefined,
        empowered: undefined,
        resplendent: 1,
        incandescent: 2,
        transcendent: 3,
      },
      (value: number) => value,
    ),
  },
};

export const harmoniousSacrifice: CraftingTechnique = {
  name: 'Harmonious Sacrifice',
  icon: harmoniousSacrificeIcon,
  poolCost: 30,
  stabilityCost: 5,
  successChance: 1,
  conditionRequirement: 'positive',
  cooldown: 0,
  disableAtMaxStacks: true,
  effects: [
    {
      kind: 'createBuff',
      buff: {
        name: 'Harmonious Sacrifice',
        icon: harmoniousSacrificeIcon,
        canStack: true,
        maxStacks: 10,
        statsTooltip: `Qi Cost Penalty: <num>8%</num> per stack to a maximum of <num>80%</num>.
        <br/>
        Stability Cost Reduction: <num>8%</num> per stack to a maximum of <num>80%</num>`,
        stats: {
          qiCostPenalty: {
            value: 1,
            stat: undefined,
            eqn: 'stacks * 8',
          },
          stabilityCostReduction: {
            value: 1,
            stat: undefined,
            eqn: 'stacks * 8',
          },
        },
        effects: [],
        onFusion: [],
        onRefine: [],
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
  upgradeMasteries: {},
};

export const conditionBuffActions = [
  harmoniousEmpowerment,
  harmoniousPrecision,
  harmoniousExpansion,
  harmoniousResilience,
  harmoniousSacrifice,
];
