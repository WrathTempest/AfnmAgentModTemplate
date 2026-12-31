import { CraftingBuff } from '../../types/craftingBuff';

import focusIcon from '../../assets/techniques/crafting/focus.png';
import focusedFusionIcon from '../../assets/techniques/crafting/focusedFusion.png';
import focusedRefineIcon from '../../assets/techniques/crafting/focusedRefine.png';
import focusedRecirculationIcon from '../../assets/techniques/crafting/focusedRecirculation.png';
import focusedStabilizationIcon from '../../assets/techniques/crafting/focusedStabilization.png';
import focusedOppositionIcon from '../../assets/techniques/crafting/focusedOpposition.png';
import enhancingFocusIcon from '../../assets/techniques/crafting/enhancingFocus.png';

import { CraftingTechnique } from '../../types/craftingTechnique';
import {
  createCompletionUpgradeMap,
  createPerfectionUpgradeMap,
  createPoolUpgradeMap,
  createUpgradeMapSimple,
} from './mastery/createUpgradeMap';

export const focus: CraftingBuff = {
  name: 'Focus',
  icon: focusIcon,
  canStack: true,
  effectHint: 'Used to activate certain crafting actions.',
  stats: undefined,
  effects: [],
  onFusion: [],
  onRefine: [],
  stacks: 1,
  displayLocation: 'avatar',
};

export const focusedRefine: CraftingTechnique = {
  name: 'Focused Refine',
  icon: focusedRefineIcon,
  poolCost: 12,
  stabilityCost: 5,
  successChance: 1,
  buffCost: {
    buff: focus,
    amount: 1,
  },
  cooldown: 0,
  effects: [
    {
      kind: 'perfection',
      amount: {
        value: 1.7,
        stat: 'control',
        upgradeKey: 'perfection',
      },
    },
  ],
  currentCooldown: 0,
  type: 'refine',
  realm: 'qiCondensation',
  upgradeMasteries: {
    perfection: createPerfectionUpgradeMap('perfection', 'empowered'),
  },
};

export const focusTechnique: CraftingTechnique = {
  name: 'Focus',
  icon: focusIcon,
  poolCost: 10,
  stabilityCost: 1,
  noMaxStabilityLoss: true,
  successChance: 1,
  cooldown: 1,
  showCreatesBuff: true,
  effects: [
    {
      kind: 'createBuff',
      buff: focus,
      stacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  type: 'support',
  realm: 'qiCondensation',
  currentCooldown: 0,
};

export const focusedFusion: CraftingTechnique = {
  name: 'Focused Fusion',
  icon: focusedFusionIcon,
  poolCost: 5,
  stabilityCost: 5,
  buffCost: {
    buff: focus,
    amount: 1,
  },
  successChance: 1,
  cooldown: 0,
  effects: [
    {
      kind: 'completion',
      amount: {
        value: 2.1,
        stat: 'intensity',
        upgradeKey: 'completion',
      },
    },
  ],
  currentCooldown: 0,
  type: 'fusion',
  realm: 'qiCondensation',
  upgradeMasteries: {
    completion: createCompletionUpgradeMap('completion', 'empowered'),
  },
};

export const focusedRecirculation: CraftingTechnique = {
  name: 'Focused Recirculation',
  icon: focusedRecirculationIcon,
  poolCost: 0,
  stabilityCost: 5,
  buffCost: {
    buff: focus,
    amount: 2,
  },
  successChance: 1,
  cooldown: 9,
  tooltip:
    'Restore <num>1</num> Qi Pool per <num>2%</num> the craft is completed up to a maximum of <num>50</num>.',
  effects: [
    {
      kind: 'pool',
      amount: {
        value: 0.5,
        stat: undefined,
        eqn: '(completion / maxcompletion) * 100',
        max: {
          value: 50,
          stat: undefined,
        },
      },
    },
  ],
  currentCooldown: 0,
  type: 'support',
  realm: 'coreFormation',
};

export const focusedStabilization: CraftingTechnique = {
  name: 'Focused Stabilization',
  icon: focusedStabilizationIcon,
  poolCost: 35,
  stabilityCost: 0,
  successChance: 1,
  cooldown: 8,
  buffRequirement: {
    buff: focus,
    amount: 5,
  },
  noMaxStabilityLoss: true,
  effects: [
    {
      kind: 'stability',
      amount: {
        value: 5,
        stat: undefined,
        scaling: focus.name,
        upgradeKey: 'stability',
      },
    },
    {
      kind: 'maxStability',
      amount: {
        value: 2,
        stat: undefined,
      },
    },
    {
      kind: 'consumeBuff',
      buff: focus,
      stacks: {
        value: 1,
        stat: undefined,
        scaling: focus.name,
      },
    },
  ],
  tooltip:
    'Consume all <name>Focus</name> and restore {stability.amount} stability per stack and {maxStability.amount} maximum stability.',
  type: 'stabilize',
  realm: 'coreFormation',
  currentCooldown: 0,
  upgradeMasteries: {
    stability: createUpgradeMapSimple(
      'stability',
      'incandescent',
      'Increase stability restored per <name>Focus</name> by <num>{change}</num>.',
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

export const enhancingFocus: CraftingTechnique = {
  name: 'Enhancing Focus',
  icon: enhancingFocusIcon,
  poolCost: 38,
  stabilityCost: 5,
  successChance: 1,
  cooldown: 8,
  buffRequirement: {
    buff: focus,
    amount: 1,
  },
  tooltip: 'Double your {[0].buff}.',
  effects: [
    {
      kind: 'createBuff',
      buff: focus,
      stacks: {
        value: 1,
        stat: undefined,
        scaling: focus.name,
      },
    },
  ],
  type: 'support',
  realm: 'pillarCreation',
  currentCooldown: 0,
};

export const focusedOpposition: CraftingTechnique = {
  name: 'Focused Opposition',
  icon: focusedOppositionIcon,
  poolCost: 0,
  stabilityCost: 5,
  successChance: 1,
  cooldown: 13,
  buffCost: {
    buff: focus,
    amount: 3,
  },
  effects: [
    {
      kind: 'pool',
      amount: {
        value: 0.13,
        stat: 'maxpool',
        upgradeKey: 'pool',
      },
    },
  ],
  type: 'support',
  realm: 'pillarCreation',
  currentCooldown: 0,
  upgradeMasteries: {
    pool: createPoolUpgradeMap('pool', 'empowered'),
  },
};

export const focusActions = [
  focusedRefine,
  focusTechnique,
  focusedFusion,
  focusedRecirculation,
  focusedStabilization,
  enhancingFocus,
  focusedOpposition,
];
