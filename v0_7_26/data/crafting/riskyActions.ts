import { CraftingTechnique } from '../../types/craftingTechnique';

import desperateStabilizeIcon from '../../assets/techniques/crafting/desperateStabilize.png';
import explosiveFusionIcon from '../../assets/techniques/crafting/explosiveFusion.png';
import rapidFusionIcon from '../../assets/techniques/crafting/rapidFusion.png';
import unstableRefineIcon from '../../assets/techniques/crafting/unstableRefine.png';
import unstableReenergisationIcon from '../../assets/techniques/crafting/unstableReenergisation.png';
import explosiveRefinementIcon from '../../assets/techniques/crafting/explosiveRefinement.png';
import {
  createCompletionUpgradeMap,
  createPerfectionUpgradeMap,
  createPoolUpgradeMap,
  createStabilityUpgradeMap,
} from './mastery/createUpgradeMap';

export const rapidFusion: CraftingTechnique = {
  name: 'Rapid Fusion',
  icon: rapidFusionIcon,
  poolCost: 0,
  stabilityCost: 10,
  successChance: 0.65,
  cooldown: 0,
  effects: [
    {
      kind: 'completion',
      amount: {
        value: 2.5,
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

export const explosiveFusion: CraftingTechnique = {
  name: 'Explosive Fusion',
  icon: explosiveFusionIcon,
  poolCost: 0,
  stabilityCost: 10,
  successChance: 0.5,
  cooldown: 0,
  effects: [
    {
      kind: 'completion',
      amount: {
        value: 5,
        stat: 'intensity',
        upgradeKey: 'completion',
      },
    },
  ],
  currentCooldown: 0,
  type: 'fusion',
  realm: 'meridianOpening',
  upgradeMasteries: {
    completion: createCompletionUpgradeMap('completion', 'empowered'),
  },
};

export const unstableRefine: CraftingTechnique = {
  name: 'Unstable Refine',
  icon: unstableRefineIcon,
  poolCost: 0,
  stabilityCost: 10,
  successChance: 0.6,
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

export const explosiveRefinement: CraftingTechnique = {
  name: 'Explosive Refinement',
  icon: explosiveRefinementIcon,
  poolCost: 0,
  stabilityCost: 10,
  successChance: 0.4,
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
  currentCooldown: 0,
  type: 'refine',
  realm: 'meridianOpening',
  upgradeMasteries: {
    perfection: createPerfectionUpgradeMap('perfection', 'empowered'),
  },
};

export const desperateStabilize: CraftingTechnique = {
  name: 'Desperate Stabilize',
  icon: desperateStabilizeIcon,
  poolCost: 0,
  stabilityCost: 10,
  successChance: 0.5,
  cooldown: 20,
  noMaxStabilityLoss: true,
  effects: [
    {
      kind: 'stability',
      amount: {
        value: 30,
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

export const unstableReenergisation: CraftingTechnique = {
  name: 'Unstable Re-energisation',
  icon: unstableReenergisationIcon,
  poolCost: 0,
  stabilityCost: 5,
  successChance: 0.5,
  cooldown: 10,
  effects: [
    {
      kind: 'pool',
      amount: {
        value: 50,
        stat: undefined,
        upgradeKey: 'pool',
      },
    },
  ],
  currentCooldown: 0,
  type: 'support',
  realm: 'qiCondensation',
  upgradeMasteries: {
    pool: createPoolUpgradeMap('pool', 'empowered'),
  },
};

export const riskyActions = [
  rapidFusion,
  explosiveFusion,
  unstableRefine,
  desperateStabilize,
  explosiveRefinement,
  unstableReenergisation,
];
