import { CraftingTechnique } from '../../types';

import toxicFusionIcon from '../../assets/techniques/crafting/toxicFusion.png';
import venomousExtractionIcon from '../../assets/techniques/crafting/venomousExtraction.png';
import corrosivePerfectionIcon from '../../assets/techniques/crafting/corrosivePerfection.png';
import flameEchoIcon from '../../assets/techniques/crafting/FlameEcho.png';
import elixirRenewalIcon from '../../assets/techniques/none/ElixirRenewal.png';
import {
  createCompletionUpgradeMap,
  createUpgradeMapSimple,
  createPoolUpgradeMap,
  createPerfectionUpgradeMap,
} from './mastery/createUpgradeMap';

export const toxicFusion: CraftingTechnique = {
  name: 'Toxic Fusion',
  icon: toxicFusionIcon,
  poolCost: 0,
  stabilityCost: 10,
  successChance: 1,
  cooldown: 3,
  effects: [
    {
      kind: 'completion',
      amount: {
        value: 1,
        stat: 'intensity',
        upgradeKey: 'completion',
      },
    },
    {
      kind: 'cleanseToxicity',
      amount: {
        value: 0.15,
        stat: 'maxtoxicity',
        upgradeKey: 'cleanse',
      },
    },
  ],
  type: 'fusion',
  realm: 'qiCondensation',
  currentCooldown: 0,
  upgradeMasteries: {
    completion: createCompletionUpgradeMap('completion', 'empowered'),
    cleanse: createUpgradeMapSimple(
      'cleanse',
      'resplendent',
      'Increase toxicity cleansed by <num>{change}%</num>.',
      true,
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

export const venomousExtraction: CraftingTechnique = {
  name: 'Venomous Extraction',
  icon: venomousExtractionIcon,
  poolCost: 0,
  stabilityCost: 5,
  successChance: 1,
  cooldown: 9,
  tooltip:
    'Restore <num>1</num> Qi Pool per <num>2%</num> toxicity you have, up to a maximum of {pool.amount}.',
  effects: [
    {
      kind: 'pool',
      amount: {
        value: 50,
        stat: undefined,
        eqn: 'toxicity/maxtoxicity',
        upgradeKey: 'pool',
      },
    },
  ],
  type: 'support',
  realm: 'pillarCreation',
  currentCooldown: 0,
  upgradeMasteries: {
    pool: createPoolUpgradeMap('pool', 'resplendent'),
  },
};

export const corrosivePerfection: CraftingTechnique = {
  name: 'Corrosive Perfection',
  icon: corrosivePerfectionIcon,
  poolCost: 15,
  stabilityCost: 10,
  successChance: 1,
  cooldown: 2,
  tooltip:
    'Increase completion by {completion.amount} and perfection by {perfection.amount} based on current toxicity, gaining maximum completion and perfection when toxicity is full.',
  effects: [
    {
      kind: 'completion',
      amount: {
        value: 0.75,
        stat: 'intensity',
        eqn: 'toxicity/maxtoxicity',
        upgradeKey: 'completion',
      },
    },
    {
      kind: 'perfection',
      amount: {
        value: 0.75,
        stat: 'control',
        eqn: 'toxicity/maxtoxicity',
        upgradeKey: 'perfection',
      },
    },
  ],
  type: 'refine',
  realm: 'pillarCreation',
  currentCooldown: 0,
  upgradeMasteries: {
    completion: createCompletionUpgradeMap('completion', 'resplendent'),
    perfection: createPerfectionUpgradeMap('perfection', 'resplendent'),
  },
};

export const flameEcho: CraftingTechnique = {
  name: 'Flame Echo',
  icon: flameEchoIcon,
  poolCost: 25,
  stabilityCost: 10,
  successChance: 1,
  cooldown: 1,
  effects: [
    {
      kind: 'createBuff',
      buff: {
        name: 'Flame Echo',
        icon: flameEchoIcon,
        canStack: true,
        stats: undefined,
        tooltip:
          'Records your Toxicity percentage when gained.<br/>On fusion actions, increase completion by {fusion.completion.amount} per <num>1%</num> recorded Toxicity, then lose a stack.<br/>On refine actions, increase perfection by {refine.perfection.amount} per <num>1%</num> recorded Toxicity, then lose a stack.',
        stateTooltip: 'Recorded Toxicity: <num>{rememberedToxicity}%</num>.',
        initialState: {
          rememberedToxicity: '100 * toxicity / maxtoxicity',
        },
        effects: [],
        onFusion: [
          {
            kind: 'completion',
            amount: {
              value: 0.0055,
              stat: 'intensity',
              scaling: 'rememberedToxicity',
              upgradeKey: 'rememberedCompletion',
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
        onRefine: [
          {
            kind: 'perfection',
            amount: {
              value: 0.0055,
              stat: 'control',
              scaling: 'rememberedToxicity',
              upgradeKey: 'rememberedPerfection',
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
      },
      stacks: {
        value: 5,
        stat: undefined,
      },
    },
  ],
  type: 'support',
  realm: 'lifeFlourishing',
  currentCooldown: 0,
  upgradeMasteries: {
    rememberedCompletion: createCompletionUpgradeMap('rememberedCompletion', 'resplendent'),
    rememberedPerfection: createPerfectionUpgradeMap('rememberedPerfection', 'resplendent'),
  },
};

export const elixirRenewal: CraftingTechnique = {
  name: 'Elixir Renewal',
  icon: elixirRenewalIcon,
  poolCost: 25,
  stabilityCost: 5,
  successChance: 1,
  cooldown: 5,
  tooltip:
    'Extend every active <name>Pill</name> buff by <num>{modifyBuffGroup.amount.value}</num> actions.',
  effects: [
    {
      kind: 'modifyBuffGroup',
      group: 'Pill',
      amount: {
        value: 3,
        stat: undefined,
      },
    },
  ],
  type: 'support',
  realm: 'lifeFlourishing',
  currentCooldown: 0,
};

export const celadonFlameActions = [
  toxicFusion,
  venomousExtraction,
  corrosivePerfection,
  flameEcho,
  elixirRenewal,
];
