import { CraftingBuff, CraftingTechnique } from '../../types';

// The Esoterica playstyle, sold as lots at the Chenmai Auction
// (see src/data/auction/itemPool.ts). Each lot is a page torn from a forbidden
// alchemical tome: working its formula faster than you can master it racks up
// Deviation, which can be ridden for power or distilled back out.
// Icons are recipe-tome art shared across the set.
import deviationIcon from '../../assets/techniques/crafting/Debt.png';
import esotericFusionIcon from '../../assets/techniques/crafting/OverdrawFusion.png';
import esotericRefinementIcon from '../../assets/techniques/crafting/OverdrawRefine.png';
import esotericInfusionIcon from '../../assets/techniques/crafting/BorrowedQi.png';
import esotericConvergenceIcon from '../../assets/techniques/crafting/LeverageStrike.png';
import distillationIcon from '../../assets/techniques/crafting/PartialRepayment.png';

import {
  createCompletionUpgradeMap,
  createPerfectionUpgradeMap,
  createPoolUpgradeMap,
  createUpgradeMapSimple,
} from './mastery/createUpgradeMap';

/**
 * Deviation is a pure liability resource. Each stack marks how far the working has
 * strayed from the tome's true formula, raising the stability cost of every action
 * by 10%. It is never taxed on stabilize actions (those have no stability cost), so
 * distilling it back out is always affordable. Carrying high Deviation empowers
 * Esoteric Convergence, but the compounding cost is the only leash.
 */
export const deviation: CraftingBuff = {
  name: 'Deviation',
  icon: deviationIcon,
  canStack: true,
  statsTooltip: 'Increases the <b>Stability cost</b> of all actions by <num>5%</num> per stack.',
  stats: {
    stabilityCostPenalty: {
      value: 5,
      stat: undefined,
      scaling: 'stacks',
    },
  },
  effects: [],
  onFusion: [],
  onRefine: [],
  stacks: 1,
  displayLocation: 'avatar',
};

// Icon prompt (Stable Diffusion): an open alchemical tome with a half-traced jade-green
// formula bleeding off the page into a swirling reaction; xianxia alchemy skill icon,
// jade-green glow, ornate emblem, dark background, painterly, centered.
export const esotericFusion: CraftingTechnique = {
  name: 'Esoteric Fusion',
  icon: esotericFusionIcon,
  poolCost: 0,
  stabilityCost: 5,
  successChance: 1,
  cooldown: 0,
  showCreatesBuff: true,
  effects: [
    {
      kind: 'completion',
      amount: {
        value: 4,
        stat: 'intensity',
        upgradeKey: 'completion',
      },
    },
    {
      kind: 'createBuff',
      buff: deviation,
      stacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  type: 'fusion',
  realm: 'lifeFlourishing',
  currentCooldown: 0,
  upgradeMasteries: {
    completion: createCompletionUpgradeMap('completion', 'empowered'),
  },
};

// Icon prompt (Stable Diffusion): an alchemical tome beside an engraving needle tracing a
// teal-cyan formula that warps as it is copied; xianxia alchemy skill icon, teal-cyan glow,
// ornate emblem, dark background, painterly, centered.
export const esotericRefinement: CraftingTechnique = {
  name: 'Esoteric Refinement',
  icon: esotericRefinementIcon,
  poolCost: 0,
  stabilityCost: 5,
  successChance: 1,
  cooldown: 0,
  showCreatesBuff: true,
  effects: [
    {
      kind: 'perfection',
      amount: {
        value: 3,
        stat: 'control',
        upgradeKey: 'perfection',
      },
    },
    {
      kind: 'createBuff',
      buff: deviation,
      stacks: {
        value: 1,
        stat: undefined,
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

// Icon prompt (Stable Diffusion): purple qi drawn out of an open alchemical tome and poured
// into a flask through glass tubes; xianxia alchemy support icon, purple glow, ornate emblem,
// dark background, painterly, centered.
export const esotericInfusion: CraftingTechnique = {
  name: 'Esoteric Infusion',
  icon: esotericInfusionIcon,
  poolCost: 0,
  stabilityCost: 5,
  successChance: 1,
  cooldown: 5,
  showCreatesBuff: true,
  effects: [
    {
      kind: 'pool',
      amount: {
        value: 50,
        stat: undefined,
        upgradeKey: 'pool',
      },
    },
    {
      kind: 'createBuff',
      buff: deviation,
      stacks: {
        value: 2,
        stat: undefined,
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

// Icon prompt (Stable Diffusion): scattered tome pages converging into a single surging
// jade-green sigil over a mortar; xianxia alchemy skill icon, jade-green glow, ornate emblem,
// dark background, painterly, centered.
export const esotericConvergence: CraftingTechnique = {
  name: 'Esoteric Convergence',
  icon: esotericConvergenceIcon,
  poolCost: 40,
  stabilityCost: 5,
  successChance: 1,
  cooldown: 0,
  buffRequirement: {
    buff: deviation,
    amount: 1,
  },
  tooltip:
    'Increase completion by {completion.amount} and perfection by {perfection.amount} for each stack of <name>Deviation</name>.',
  effects: [
    {
      kind: 'completion',
      amount: {
        value: 0.5,
        stat: 'intensity',
        scaling: deviation.name,
        upgradeKey: 'completion',
      },
    },
    {
      kind: 'perfection',
      amount: {
        value: 0.5,
        stat: 'control',
        scaling: deviation.name,
        upgradeKey: 'perfection',
      },
    },
  ],
  type: 'fusion',
  realm: 'lifeFlourishing',
  currentCooldown: 0,
  upgradeMasteries: {
    completion: createCompletionUpgradeMap('completion', 'empowered'),
    perfection: createPerfectionUpgradeMap('perfection', 'empowered'),
  },
};

// Icon prompt (Stable Diffusion): a purple distillation coil drawing a clouded formula off a
// tome page and clarifying it into a clean line; xianxia alchemy support icon, purple glow,
// ornate emblem, dark background, painterly, centered.
export const distillation: CraftingTechnique = {
  name: 'Distillation',
  icon: distillationIcon,
  poolCost: 0,
  stabilityCost: 10,
  successChance: 1,
  cooldown: 2,
  buffRequirement: {
    buff: deviation,
    amount: 1,
  },
  effects: [
    {
      kind: 'consumeBuff',
      buff: deviation,
      stacks: {
        value: 5,
        stat: undefined,
        upgradeKey: 'deviationRemoved',
      },
    },
  ],
  type: 'support',
  realm: 'lifeFlourishing',
  currentCooldown: 0,
  upgradeMasteries: {
    deviationRemoved: createUpgradeMapSimple(
      'deviationRemoved',
      'incandescent',
      'Increase <name>Deviation</name> removed by <num>{change}</num>.',
      false,
      {
        mundane: undefined,
        qitouched: undefined,
        empowered: undefined,
        resplendent: undefined,
        incandescent: 1,
        transcendent: 2,
      },
    ),
  },
};

export const chenmaiAuctionActions = [
  esotericFusion,
  esotericRefinement,
  esotericInfusion,
  esotericConvergence,
  distillation,
];
