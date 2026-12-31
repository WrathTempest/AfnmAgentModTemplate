import { CraftingBuff } from '../../types/craftingBuff';
import { CraftingTechnique } from '../../types/craftingTechnique';

import insightIcon from '../../assets/techniques/crafting/insight.png';
import insightfulRefinementIcon from '../../assets/techniques/crafting/insightfulRefinement.png';
import insightfulFinaleIcon from '../../assets/techniques/crafting/insightfulFinale.png';
import insightfulRestorationIcon from '../../assets/techniques/crafting/insightfulRestoration.png';
import seekInsightIcon from '../../assets/techniques/crafting/seekInsight.png';
import sustainedRevelationIcon from '../../assets/techniques/crafting/sustainedRevelation.png';
import { createPerfectionUpgradeMap, createPoolUpgradeMap } from './mastery/createUpgradeMap';
import { tr } from '../../util/translation';

export const insight: CraftingBuff = {
  name: 'Insight',
  displayName: tr('Insight', {}, 'craftingBuff'),
  icon: insightIcon,
  canStack: true,
  stats: {
    control: {
      value: 0.15,
      stat: 'control',
      scaling: 'stacks',
    },
    qiCostPenalty: {
      value: 40,
      stat: undefined,
    },
  },
  effects: [],
  onFusion: [],
  onRefine: [
    {
      kind: 'addStack',
      stacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  stacks: 1,
  displayLocation: 'avatar',
};

export const perfectedUnderstanding: CraftingTechnique = {
  name: 'Perfected Understanding',
  icon: insightfulRefinementIcon,
  poolCost: 25,
  stabilityCost: 5,
  successChance: 1,
  buffRequirement: {
    buff: insight,
    amount: 1,
  },
  cooldown: 5,
  showCreatesBuff: true,
  tooltip: 'Gain <num>1</num> stack of {buff} for each <num>100%</num> perfection.',
  effects: [
    {
      kind: 'createBuff',
      buff: insight,
      stacks: {
        value: 1,
        stat: undefined,
        eqn: 'floor(perfectionPercentage / 100)',
      },
    },
  ],
  currentCooldown: 0,
  type: 'support',
  realm: 'coreFormation',
};

export const insightfulFinale: CraftingTechnique = {
  name: 'Insightful Finale',
  icon: insightfulFinaleIcon,
  poolCost: 15,
  stabilityCost: 10,
  successChance: 1,
  buffRequirement: {
    buff: insight,
    amount: 1,
  },
  cooldown: 0,
  tooltip: 'Increase perfection by {perfection.amount} per stack. Then, remove all {buff}.',
  effects: [
    {
      kind: 'perfection',
      amount: {
        value: 0.3,
        stat: 'control',
        scaling: insight.name,
        upgradeKey: 'perfection',
      },
    },
    {
      kind: 'consumeBuff',
      buff: insight,
      stacks: {
        value: 1,
        stat: undefined,
        scaling: insight.name,
      },
    },
  ],
  currentCooldown: 0,
  type: 'refine',
  realm: 'coreFormation',
  upgradeMasteries: {
    perfection: createPerfectionUpgradeMap('perfection', 'empowered'),
  },
};

export const insightfulRestoration: CraftingTechnique = {
  name: 'Insightful Restoration',
  icon: insightfulRestorationIcon,
  poolCost: 0,
  stabilityCost: 5,
  successChance: 1,
  buffRequirement: {
    buff: insight,
    amount: 1,
  },
  cooldown: 0,
  tooltip: 'Restore Qi Pool by {pool.amount} per stack. Then, remove all {buff}.',
  effects: [
    {
      kind: 'pool',
      amount: {
        value: 20,
        stat: undefined,
        scaling: insight.name,
        upgradeKey: 'pool',
      },
    },
    {
      kind: 'consumeBuff',
      buff: insight,
      stacks: {
        value: 1,
        stat: undefined,
        scaling: insight.name,
      },
    },
  ],
  type: 'support',
  realm: 'coreFormation',
  currentCooldown: 0,
  upgradeMasteries: {
    pool: createPoolUpgradeMap('pool', 'empowered'),
  },
};

export const craftersKnowledge: CraftingTechnique = {
  name: 'Crafters Knowledge',
  icon: insightIcon,
  poolCost: 18,
  stabilityCost: 0,
  successChance: 1,
  cooldown: 9999999,
  showCreatesBuff: true,
  effects: [
    {
      kind: 'createBuff',
      buff: insight,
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

export const seekInsight: CraftingTechnique = {
  name: 'Seek Insight',
  icon: seekInsightIcon,
  poolCost: 16,
  stabilityCost: 10,
  successChance: 1,
  buffRequirement: {
    buff: insight,
    amount: 1,
  },
  cooldown: 0,
  effects: [
    {
      kind: 'perfection',
      amount: {
        value: 0.9,
        stat: 'control',
        upgradeKey: 'perfection',
      },
    },
    {
      kind: 'createBuff',
      buff: insight,
      stacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  currentCooldown: 0,
  type: 'refine',
  realm: 'pillarCreation',
  upgradeMasteries: {
    perfection: createPerfectionUpgradeMap('perfection', 'empowered'),
  },
};

export const sustainedRevelationBuff: CraftingBuff = {
  name: 'Sustained Revelation',
  icon: sustainedRevelationIcon,
  canStack: true,
  maxStacks: 5,
  stats: undefined,
  effects: [],
  onFusion: [],
  onRefine: [
    {
      kind: 'perfection',
      amount: {
        value: 0.08,
        stat: 'control',
        scaling: insight.name,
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
  stacks: 1,
  displayLocation: 'avatar',
};

export const sustainedRevelation: CraftingTechnique = {
  name: 'Sustained Revelation',
  icon: sustainedRevelationIcon,
  poolCost: 25,
  stabilityCost: 5,
  successChance: 1,
  buffRequirement: {
    buff: insight,
    amount: 5,
  },
  cooldown: 8,
  effects: [
    {
      kind: 'createBuff',
      buff: sustainedRevelationBuff,
      stacks: {
        value: 5,
        stat: undefined,
      },
    },
  ],
  currentCooldown: 0,
  type: 'support',
  realm: 'lifeFlourishing',
  upgradeMasteries: {
    perfection: createPerfectionUpgradeMap('perfection', 'empowered'),
  },
};

export const insightActions = [
  perfectedUnderstanding,
  insightfulFinale,
  craftersKnowledge,
  insightfulRestoration,
  seekInsight,
  sustainedRevelation,
];
