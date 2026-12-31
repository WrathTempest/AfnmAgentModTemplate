import { CraftingTechnique } from '../../types';

import cyclingFusionIcon from '../../assets/techniques/crafting/cyclingFusion.png';
import cyclingRefineIcon from '../../assets/techniques/crafting/cyclingRefine.png';
import disciplinedTouchIcon from '../../assets/techniques/crafting/disciplinedTouch.png';
import instantRestorationIcon from '../../assets/techniques/crafting/instantRestoration.png';
import purifyingIntensityIcon from '../../assets/techniques/crafting/purifyingIntensity.png';
import fusingControlIcon from '../../assets/techniques/crafting/fusingControl.png';
import refiningRestorationIcon from '../../assets/techniques/crafting/refiningRestoration.png';
import restoringBrillianceIcon from '../../assets/techniques/crafting/restoringBrilliance.png';
import efficientFusionIcon from '../../assets/techniques/crafting/efficientFusion.png';
import stabilizingRefinementIcon from '../../assets/techniques/crafting/stabilizingRefinement.png';
import preciseFusingIcon from '../../assets/techniques/crafting/preciseFusing.png';
import preciseRefiningIcon from '../../assets/techniques/crafting/preciseRefining.png';
import grandFusionIcon from '../../assets/techniques/crafting/grandFusion.png';
import grandRefinementIcon from '../../assets/techniques/crafting/grandRefinement.png';
import controlledChaosIcon from '../../assets/techniques/crafting/controlledChaos.png';
import minuteRepairsIcon from '../../assets/techniques/crafting/minuteRepairs.png';
// TODO: placeholder icon paths; drop bespoke art at these names.
import temperedFusionIcon from '../../assets/techniques/crafting/TemperedFusion.png';
import lucidRefinementIcon from '../../assets/techniques/crafting/LucidRefinement.png';
import channelReservesIcon from '../../assets/techniques/crafting/ChannelReserves.png';
import reforgingReposeIcon from '../../assets/techniques/crafting/ReforgingRepose.png';
import twofoldEmpowermentIcon from '../../assets/techniques/crafting/TwofoldEmpowerment.png';
import {
  createCompletionUpgradeMap,
  createPerfectionUpgradeMap,
  createPoolUpgradeMap,
  createPowerUpgradeMap,
  createStabilityUpgradeMap,
  createStacksUpgradeMap,
  createUpgradeMapSimple,
} from './mastery/createUpgradeMap';

export const cyclingRefine: CraftingTechnique = {
  name: 'Cycling Refine',
  icon: cyclingRefineIcon,
  poolCost: 10,
  stabilityCost: 10,
  successChance: 1,
  cooldown: 0,
  effects: [
    {
      kind: 'perfection',
      amount: {
        value: 0.75,
        stat: 'control',
        upgradeKey: 'perfection',
      },
    },
    {
      kind: 'createBuff',
      buff: {
        name: 'Cycling Refine',
        icon: cyclingRefineIcon,
        canStack: true,
        stats: {
          intensity: {
            value: 0.4,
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
        value: 2,
        stat: undefined,
        upgradeKey: 'stacks',
      },
    },
  ],
  type: 'refine',
  realm: 'bodyForging',
  currentCooldown: 0,
  upgradeMasteries: {
    perfection: createPerfectionUpgradeMap('perfection', 'empowered'),
    stacks: createStacksUpgradeMap('stacks', 'incandescent', 'Cycling Refine', 1),
    buffPower: createUpgradeMapSimple(
      'buffPower',
      'resplendent',
      'Increase intensity gained by <num>{change}%</num>.',
      false,
      {
        mundane: undefined,
        qitouched: undefined,
        empowered: undefined,
        resplendent: 0.15,
        incandescent: 0.2,
        transcendent: 0.25,
      },
      (value: number) => Math.floor(value * 100),
    ),
  },
};

export const cyclingFusion: CraftingTechnique = {
  name: 'Cycling Fusion',
  icon: cyclingFusionIcon,
  poolCost: 10,
  stabilityCost: 10,
  successChance: 1,
  cooldown: 0,
  effects: [
    {
      kind: 'completion',
      amount: {
        value: 0.75,
        stat: 'intensity',
        upgradeKey: 'completion',
      },
    },
    {
      kind: 'createBuff',
      buff: {
        name: 'Cycling Fusion',
        icon: cyclingFusionIcon,
        canStack: true,
        stats: {
          control: {
            value: 0.4,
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
        value: 2,
        stat: undefined,
        upgradeKey: 'stacks',
      },
    },
  ],
  type: 'fusion',
  realm: 'bodyForging',
  currentCooldown: 0,
  upgradeMasteries: {
    completion: createCompletionUpgradeMap('completion', 'empowered'),
    stacks: createStacksUpgradeMap('stacks', 'incandescent', 'Cycling Fusion', 1),
    buffPower: createUpgradeMapSimple(
      'buffPower',
      'resplendent',
      'Increase control gained by <num>{change}%</num>.',
      false,
      {
        mundane: undefined,
        qitouched: undefined,
        empowered: undefined,
        resplendent: 0.15,
        incandescent: 0.2,
        transcendent: 0.25,
      },
      (value: number) => Math.floor(value * 100),
    ),
  },
};

export const disciplinedTouch: CraftingTechnique = {
  name: 'Disciplined Touch',
  icon: disciplinedTouchIcon,
  poolCost: 10,
  stabilityCost: 10,
  successChance: 1,
  cooldown: 0,
  tooltip:
    'Increase perfection by {perfection.amount} and completion by {completion.amount}. This scales with your <name>Qi Intensity</name>.',
  effects: [
    {
      kind: 'perfection',
      amount: {
        value: 0.5,
        stat: 'intensity',
        upgradeKey: 'perfection',
      },
    },
    {
      kind: 'completion',
      amount: {
        value: 0.5,
        stat: 'intensity',
        upgradeKey: 'perfection',
      },
    },
  ],
  type: 'fusion',
  realm: 'bodyForging',
  currentCooldown: 0,
  masteryKindPools: ['completion'],
  upgradeMasteries: {
    perfection: createPowerUpgradeMap(
      'perfection',
      'empowered',
      'Increase perfection and completion gained by <num>{change}%</num>.',
    ),
  },
};

export const instantRestoration: CraftingTechnique = {
  name: 'Instant Restoration',
  icon: instantRestorationIcon,
  poolCost: 44,
  stabilityCost: 0,
  successChance: 1,
  cooldown: 0,
  noMaxStabilityLoss: true,
  effects: [
    {
      kind: 'stability',
      amount: {
        value: 15,
        stat: undefined,
        upgradeKey: 'stability',
      },
    },
  ],
  type: 'stabilize',
  realm: 'bodyForging',
  currentCooldown: 0,
  upgradeMasteries: {
    stability: createStabilityUpgradeMap('stability', 'empowered'),
  },
};

export const purifyingIntensity: CraftingTechnique = {
  name: 'Purifying Intensity',
  icon: purifyingIntensityIcon,
  poolCost: 15,
  stabilityCost: 10,
  successChance: 1,
  cooldown: 0,
  tooltip:
    'Increase perfection by {perfection.amount}. This scales with your <name>Qi Intensity</name>.',
  effects: [
    {
      kind: 'perfection',
      amount: {
        value: 1.2,
        stat: 'intensity',
        upgradeKey: 'perfection',
      },
    },
  ],
  type: 'refine',
  realm: 'meridianOpening',
  currentCooldown: 0,
  masteryKindPools: ['completion'],
  upgradeMasteries: {
    perfection: createPerfectionUpgradeMap('perfection', 'empowered'),
  },
};

export const fusingControl: CraftingTechnique = {
  name: 'Fusing Control',
  icon: fusingControlIcon,
  poolCost: 15,
  stabilityCost: 10,
  successChance: 1,
  cooldown: 0,
  tooltip:
    'Increase completion by {completion.amount}. This scales with your <name>Qi Control</name>.',
  effects: [
    {
      kind: 'completion',
      amount: {
        value: 1.2,
        stat: 'control',
        upgradeKey: 'completion',
      },
    },
  ],
  type: 'fusion',
  realm: 'meridianOpening',
  currentCooldown: 0,
  masteryKindPools: ['perfection'],
  upgradeMasteries: {
    completion: createCompletionUpgradeMap('completion', 'empowered'),
  },
};

export const refiningRestoration: CraftingTechnique = {
  name: 'Refining Restoration',
  icon: refiningRestorationIcon,
  poolCost: 88,
  stabilityCost: 0,
  successChance: 1,
  cooldown: 0,
  noMaxStabilityLoss: true,
  effects: [
    {
      kind: 'createBuff',
      buff: {
        name: 'Refining Restoration',
        icon: refiningRestorationIcon,
        canStack: true,
        stats: undefined,
        effects: [],
        onRefine: [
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
        stacks: 1,
        displayLocation: 'stabilityLeft',
      },
      stacks: {
        value: 10,
        stat: undefined,
        upgradeKey: 'stacks',
      },
    },
  ],
  type: 'stabilize',
  realm: 'meridianOpening',
  currentCooldown: 0,
  upgradeMasteries: {
    stacks: createStacksUpgradeMap('stacks', 'resplendent', 'Refining Restoration', 5),
    stability: createStabilityUpgradeMap('stability', 'empowered'),
  },
};

export const restoringBrilliance: CraftingTechnique = {
  name: 'Restoring Brilliance',
  icon: restoringBrillianceIcon,
  poolCost: 0,
  stabilityCost: 0,
  successChance: 1,
  conditionRequirement: 'veryPositive',
  cooldown: 5,
  noMaxStabilityLoss: true,
  effects: [
    {
      kind: 'stability',
      amount: {
        value: 25,
        stat: undefined,
        upgradeKey: 'stability',
      },
    },
    {
      kind: 'maxStability',
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  type: 'stabilize',
  realm: 'qiCondensation',
  currentCooldown: 0,
  upgradeMasteries: {
    stability: createStabilityUpgradeMap('stability', 'empowered'),
  },
};

export const efficientFusion: CraftingTechnique = {
  name: 'Efficient Fusion',
  icon: efficientFusionIcon,
  poolCost: 10,
  stabilityCost: 10,
  successChance: 1,
  cooldown: 0,
  effects: [
    {
      kind: 'completion',
      amount: {
        value: 0.75,
        stat: 'intensity',
        upgradeKey: 'completion',
      },
    },
    {
      kind: 'createBuff',
      buff: {
        name: 'Efficient Fusion',
        icon: efficientFusionIcon,
        canStack: true,
        stats: {
          qiCostReduction: {
            value: 50,
            stat: undefined,
            upgradeKey: 'poolReduction',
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
        value: 1,
        stat: undefined,
      },
    },
  ],
  type: 'fusion',
  realm: 'qiCondensation',
  currentCooldown: 0,
  upgradeMasteries: {
    completion: createCompletionUpgradeMap('completion', 'empowered'),
    poolReduction: createUpgradeMapSimple(
      'poolReduction',
      'resplendent',
      'Increase <name>Qi Cost Reduction</name> by <num>{change}%</num>.',
      false,
      {
        mundane: undefined,
        qitouched: undefined,
        empowered: undefined,
        resplendent: 10,
        incandescent: 20,
        transcendent: 30,
      },
      (value: number) => Math.floor(value),
    ),
  },
};

export const stabilizingRefinement: CraftingTechnique = {
  name: 'Stabilizing Refinement',
  icon: stabilizingRefinementIcon,
  poolCost: 15,
  stabilityCost: 10,
  successChance: 1,
  cooldown: 0,
  effects: [
    {
      kind: 'perfection',
      amount: {
        value: 0.75,
        stat: 'control',
        upgradeKey: 'perfection',
      },
    },
    {
      kind: 'createBuff',
      buff: {
        name: 'Stabilizing Refinement',
        icon: stabilizingRefinementIcon,
        canStack: true,
        stats: {
          stabilityCostReduction: {
            value: 50,
            stat: undefined,
            upgradeKey: 'stabilityCostPercentage',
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
        value: 1,
        stat: undefined,
      },
    },
  ],
  type: 'refine',
  realm: 'qiCondensation',
  currentCooldown: 0,
  upgradeMasteries: {
    perfection: createPerfectionUpgradeMap('perfection', 'empowered'),
    stabilityCostPercentage: createUpgradeMapSimple(
      'stabilityCostPercentage',
      'resplendent',
      'Increase <name>Stability Cost Reduction</name> by <num>{change}%</num>.',
      false,
      {
        mundane: undefined,
        qitouched: undefined,
        empowered: undefined,
        resplendent: 10,
        incandescent: 20,
        transcendent: 30,
      },
      (value: number) => Math.floor(value),
    ),
  },
};

export const preciseFusing: CraftingTechnique = {
  name: 'Precise Fusing',
  icon: preciseFusingIcon,
  poolCost: 10,
  stabilityCost: 10,
  successChance: 1,
  cooldown: 0,
  effects: [
    {
      kind: 'completion',
      amount: {
        value: 0.75,
        stat: 'intensity',
        upgradeKey: 'completion',
      },
    },
    {
      kind: 'createBuff',
      buff: {
        name: 'Precise Fusing',
        icon: preciseFusingIcon,
        canStack: false,
        stats: {
          successChanceBonus: {
            value: 0.2,
            stat: undefined,
            upgradeKey: 'successBonus',
          },
        },
        effects: [
          {
            kind: 'negate',
          },
        ],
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
  type: 'fusion',
  realm: 'coreFormation',
  currentCooldown: 0,
  upgradeMasteries: {
    completion: createCompletionUpgradeMap('completion', 'empowered'),
    successBonus: createUpgradeMapSimple(
      'successBonus',
      'resplendent',
      'Increase success chance bonus by <num>{change}%</num>.',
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

export const preciseRefining: CraftingTechnique = {
  name: 'Precise Refining',
  icon: preciseRefiningIcon,
  poolCost: 10,
  stabilityCost: 10,
  successChance: 1,
  cooldown: 0,
  effects: [
    {
      kind: 'perfection',
      amount: {
        value: 0.75,
        stat: 'control',
        upgradeKey: 'perfection',
      },
    },
    {
      kind: 'createBuff',
      buff: {
        name: 'Precise Refining',
        icon: preciseRefiningIcon,
        canStack: false,
        stats: {
          successChanceBonus: {
            value: 0.2,
            stat: undefined,
            upgradeKey: 'successBonus',
          },
        },
        effects: [
          {
            kind: 'negate',
          },
        ],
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
  type: 'refine',
  realm: 'coreFormation',
  currentCooldown: 0,
  upgradeMasteries: {
    perfection: createPerfectionUpgradeMap('perfection', 'empowered'),
    successBonus: createUpgradeMapSimple(
      'successBonus',
      'resplendent',
      'Increase success chance bonus by <num>{change}%</num>.',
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

export const grandFusion: CraftingTechnique = {
  name: 'Grand Fusion',
  icon: grandFusionIcon,
  poolCost: 5,
  stabilityCost: 20,
  successChance: 1,
  cooldown: 0,
  effects: [
    {
      kind: 'completion',
      amount: {
        value: 3.5,
        stat: 'intensity',
        upgradeKey: 'completion',
      },
    },
  ],
  type: 'fusion',
  realm: 'coreFormation',
  currentCooldown: 0,
  upgradeMasteries: {
    completion: createCompletionUpgradeMap('completion', 'empowered'),
  },
};

export const grandRefinement: CraftingTechnique = {
  name: 'Grand Refinement',
  icon: grandRefinementIcon,
  poolCost: 5,
  stabilityCost: 20,
  successChance: 1,
  cooldown: 0,
  effects: [
    {
      kind: 'perfection',
      amount: {
        value: 3,
        stat: 'control',
        upgradeKey: 'perfection',
      },
    },
  ],
  type: 'refine',
  realm: 'coreFormation',
  currentCooldown: 0,
  upgradeMasteries: {
    perfection: createPerfectionUpgradeMap('perfection', 'empowered'),
  },
};

export const controlledChaos: CraftingTechnique = {
  name: 'Controlled Chaos',
  icon: controlledChaosIcon,
  poolCost: 120,
  stabilityCost: 30,
  successChance: 1,
  cooldown: 5,
  upgradeKey: 'stacks',
  effects: [
    {
      kind: 'createBuff',
      buff: {
        name: 'Controlled Chaos',
        icon: controlledChaosIcon,
        canStack: true,
        stats: {
          stabilityCostReduction: {
            value: 75,
            stat: undefined,
            upgradeKey: 'stabilityCostPercentage',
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
        stacks: 5,
        displayLocation: 'none',
      },
      stacks: {
        value: 5,
        stat: undefined,
        upgradeKey: 'stacks',
      },
    },
  ],
  type: 'support',
  realm: 'pillarCreation',
  currentCooldown: 0,
  upgradeMasteries: {
    stacks: createStacksUpgradeMap('stacks', 'incandescent', 'Controlled Chaos', 1),
    stabilityCostPercentage: createUpgradeMapSimple(
      'stabilityCostPercentage',
      'incandescent',
      'Increase <name>Stability Cost Reduction</name> by <num>{change}%</num>.',
      false,
      {
        mundane: undefined,
        qitouched: undefined,
        empowered: undefined,
        resplendent: undefined,
        incandescent: 5,
        transcendent: 10,
      },
      (value: number) => Math.floor(value),
    ),
  },
};

export const minuteRepairs: CraftingTechnique = {
  name: 'Minute Repairs',
  icon: minuteRepairsIcon,
  poolCost: 26,
  stabilityCost: 0,
  successChance: 1,
  cooldown: 0,
  noMaxStabilityLoss: true,
  effects: [
    {
      kind: 'stability',
      amount: {
        value: 5,
        stat: undefined,
        upgradeKey: 'stability',
      },
    },
  ],
  type: 'stabilize',
  realm: 'pillarCreation',
  currentCooldown: 0,
  upgradeMasteries: {
    stability: createStabilityUpgradeMap('stability', 'empowered'),
  },
};

// --- Life Flourishing capstones, sold at the Nine Mountain Sect Favour Exchange ---

/**
 * Concept: completion scales with the craft's current stability. The more stable
 * the work, the more progress a fusion channels into it, rewarding a stabilise-first
 * approach and self-limiting as it eats into that stability.
 */
// Icon prompt (Stable Diffusion): an alchemy crucible of molten metal being tempered and quenched by a steady jade-green qi flame, hammer and tongs beside it; xianxia alchemy skill icon, jade-green glow, ornate emblem, dark background, painterly, centered.
export const temperedFusion: CraftingTechnique = {
  name: 'Tempered Fusion',
  icon: temperedFusionIcon,
  poolCost: 12,
  stabilityCost: 5,
  successChance: 1,
  cooldown: 0,
  tooltip:
    'Increase completion by {completion.amount}, in proportion to your current stability. Reaches its full value only at maximum stability.',
  effects: [
    {
      kind: 'completion',
      amount: {
        value: 5,
        stat: 'intensity',
        eqn: 'stability / maxstability',
        upgradeKey: 'completion',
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

/**
 * Concept: perfection scales with how complete the craft already is. Weak early,
 * strong once the work is near finished, rewarding completing before polishing.
 * Distinct from the Tempting actions, which destroy completion to convert it.
 */
// Icon prompt (Stable Diffusion): a flawless jade pill being polished on a silk cloth beside a crystal lens and fine alchemy tools, clear teal-cyan qi; xianxia alchemy skill icon, teal-cyan glow, ornate emblem, dark background, painterly, centered.
export const lucidRefinement: CraftingTechnique = {
  name: 'Lucid Refinement',
  icon: lucidRefinementIcon,
  poolCost: 20,
  stabilityCost: 10,
  successChance: 1,
  cooldown: 0,
  tooltip: 'Increase perfection by {perfection.amount} per <num>100%</num> the craft is completed.',
  effects: [
    {
      kind: 'perfection',
      amount: {
        value: 1,
        stat: 'control',
        eqn: 'floor(completionPercentage / 100)',
        upgradeKey: 'perfection',
      },
    },
  ],
  type: 'refine',
  realm: 'lifeFlourishing',
  currentCooldown: 0,
  upgradeMasteries: {
    perfection: createPerfectionUpgradeMap('perfection', 'empowered'),
  },
};

/**
 * Concept: the inverse of Forceful Stabilize. Spend a large chunk of current
 * stability to restore a big Qi pool. The pool/stability exchange only ran one
 * direction (pool into stability) before this.
 */
// Icon prompt (Stable Diffusion): a cracked alchemy spirit-gourd siphoning qi through glass tubes into a brimming flask, purple qi streams; xianxia alchemy support icon, purple glow, ornate emblem, dark background, painterly, centered.
export const channelReserves: CraftingTechnique = {
  name: 'Channel Reserves',
  icon: channelReservesIcon,
  poolCost: 0,
  stabilityCost: 25,
  successChance: 1,
  cooldown: 9,
  effects: [
    {
      kind: 'pool',
      amount: {
        value: 99,
        stat: undefined,
        upgradeKey: 'pool',
      },
    },
  ],
  type: 'support',
  realm: 'lifeFlourishing',
  currentCooldown: 0,
  upgradeMasteries: {
    pool: createPoolUpgradeMap('pool', 'empowered'),
  },
};

/**
 * Concept: the only dedicated restore of MAX stability, the master limiter of a
 * craft. Priced to match: it dumps almost an entire Qi pool and can only be used
 * roughly once per craft, making rebuilding the ceiling a deliberate, costly reset
 * rather than a tool you lean on.
 */
// Icon prompt (Stable Diffusion): a shattered alchemy cauldron mended with molten gold seams like kintsugi, anvil and hammer, gold-amber qi; xianxia alchemy stabilize icon, gold-amber glow, ornate emblem, dark background, painterly, centered.
export const reforgingRepose: CraftingTechnique = {
  name: 'Reforging Repose',
  icon: reforgingReposeIcon,
  poolCost: 200,
  stabilityCost: 0,
  successChance: 1,
  cooldown: 9999999,
  noMaxStabilityLoss: true,
  tooltip: 'Restore maximum stability by <num>5</num>.',
  effects: [
    {
      kind: 'maxStability',
      amount: {
        value: 5,
        stat: undefined,
      },
    },
  ],
  currentCooldown: 0,
  type: 'stabilize',
  realm: 'lifeFlourishing',
};

// Icon prompt (Stable Diffusion): an ornate alchemy balance scale weighing two glowing vials of crimson and azure elixir, bound by purple qi; xianxia alchemy support icon, purple glow, ornate emblem, dark background, painterly, centered.
export const twofoldEmpowerment: CraftingTechnique = {
  name: 'Twofold Empowerment',
  icon: twofoldEmpowermentIcon,
  poolCost: 30,
  stabilityCost: 10,
  successChance: 1,
  cooldown: 8,
  upgradeKey: 'stacks',
  effects: [
    {
      kind: 'createBuff',
      buff: {
        name: 'Twofold Empowerment',
        icon: twofoldEmpowermentIcon,
        canStack: true,
        stats: {
          intensity: {
            value: 0.5,
            stat: 'intensity',
            upgradeKey: 'buffPower',
          },
          control: {
            value: 0.5,
            stat: 'control',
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
        value: 8,
        stat: undefined,
        upgradeKey: 'stacks',
      },
    },
  ],
  type: 'support',
  realm: 'lifeFlourishing',
  currentCooldown: 0,
  upgradeMasteries: {
    stacks: createStacksUpgradeMap('stacks', 'resplendent', 'Twofold Empowerment', 2),
    buffPower: createUpgradeMapSimple(
      'buffPower',
      'resplendent',
      'Increase intensity and control gained by <num>{change}%</num>.',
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

export const mountainActions = [
  cyclingRefine,
  cyclingFusion,
  disciplinedTouch,
  instantRestoration,
  purifyingIntensity,
  fusingControl,
  refiningRestoration,
  restoringBrilliance,
  efficientFusion,
  stabilizingRefinement,
  preciseFusing,
  preciseRefining,
  grandFusion,
  grandRefinement,
  controlledChaos,
  minuteRepairs,
  temperedFusion,
  lucidRefinement,
  channelReserves,
  reforgingRepose,
  twofoldEmpowerment,
];
