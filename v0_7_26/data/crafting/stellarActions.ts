import { CraftingBuff, CraftingTechnique } from '../../types';

import stellarInfusionIcon from '../../assets/techniques/crafting/stellarInfusion.png';
import stellarRefinementIcon from '../../assets/techniques/crafting/stellarRefinement.png';
import stellarEnergyIcon from '../../assets/techniques/crafting/stellarEnergy.png';
import {
  createCompletionUpgradeMap,
  createPerfectionUpgradeMap,
  createUpgradeMapSimple,
} from './mastery/createUpgradeMap';

export const stellarEnergy: CraftingBuff = {
  name: 'Stellar Energy',
  icon: stellarEnergyIcon,
  canStack: true,
  maxStacks: 10,
  stats: {
    intensity: {
      value: 0.02,
      stat: 'intensity',
      scaling: 'stacks',
      max: {
        value: 0.2,
        stat: 'intensity',
      },
    },
    control: {
      value: 0.02,
      stat: 'control',
      scaling: 'stacks',
      max: {
        value: 0.2,
        stat: 'control',
      },
    },
  },
  effectHint: 'Consumed to empower Stellar crafting actions.',
  effects: [],
  onFusion: [],
  onRefine: [],
  stacks: 1,
  displayLocation: 'avatar',
  cantUpgrade: true,
};

export const stellarInfusion: CraftingTechnique = {
  name: 'Stellar Infusion',
  icon: stellarInfusionIcon,
  poolCost: 3,
  stabilityCost: 8,
  successChance: 1,
  cooldown: 0,
  tooltip:
    'Increase completion by {[0].amount} and gain <num>1</num> stack of <name>Stellar Energy</name>. If you have <num>10</num> stacks of <name>Stellar Energy</name> consume them to release a nova that increases completion by {[2].amount}.',
  effects: [
    // Weak completion effect (always happens)
    {
      kind: 'completion',
      amount: {
        value: 1.6,
        stat: 'intensity',
        upgradeKey: 'completion',
      },
    },
    // Build stellar energy (always happens)
    {
      kind: 'createBuff',
      buff: stellarEnergy,
      stacks: {
        value: 1,
        stat: undefined,
      },
    },
    // Stellar Nova effect (only with 10+ energy)
    {
      kind: 'completion',
      condition: {
        kind: 'buff',
        buff: stellarEnergy,
        count: 10,
        mode: 'more',
      },
      amount: {
        value: 4.4,
        stat: 'intensity',
        upgradeKey: 'stellarNova',
      },
    },
    // Consume all stellar energy when nova triggers
    {
      kind: 'consumeBuff',
      condition: {
        kind: 'buff',
        buff: stellarEnergy,
        count: 10,
        mode: 'more',
      },
      buff: stellarEnergy,
      stacks: {
        value: 1,
        stat: undefined,
        scaling: stellarEnergy.name,
      },
    },
  ],
  type: 'fusion',
  realm: 'pillarCreation',
  currentCooldown: 0,
  upgradeMasteries: {
    completion: createCompletionUpgradeMap('completion', 'empowered'),
    stellarNova: createUpgradeMapSimple(
      'stellarNova',
      'resplendent',
      'Increase stellar nova completion by <num>{change}%</num>.',
      false,
      {
        mundane: undefined,
        qitouched: undefined,
        empowered: undefined,
        resplendent: 0.2,
        incandescent: 0.4,
        transcendent: 0.6,
      },
      (value: number) => Math.floor(value * 100),
    ),
  },
};

export const stellarRefinement: CraftingTechnique = {
  name: 'Stellar Refinement',
  icon: stellarRefinementIcon,
  poolCost: 12,
  stabilityCost: 8,
  successChance: 1,
  cooldown: 0,
  tooltip:
    'Increase perfection by {[0].amount} and gain <num>1</num> stack of <name>Stellar Energy</name>. If you have <num>10</num> stacks of <name>Stellar Energy</name> consume them to to release a nova that increases perfection by {[2].amount}.',
  effects: [
    // Weak perfection effect (always happens)
    {
      kind: 'perfection',
      amount: {
        value: 1.5,
        stat: 'control',
        upgradeKey: 'perfection',
      },
    },
    // Build stellar energy (always happens)
    {
      kind: 'createBuff',
      buff: stellarEnergy,
      stacks: {
        value: 1,
        stat: undefined,
      },
    },
    // Stellar Nova effect (only with 10+ energy)
    {
      kind: 'perfection',
      condition: {
        kind: 'buff',
        buff: stellarEnergy,
        count: 10,
        mode: 'more',
      },
      amount: {
        value: 3.6,
        stat: 'control',
        upgradeKey: 'stellarNova',
      },
    },
    // Consume all stellar energy when nova triggers
    {
      kind: 'consumeBuff',
      condition: {
        kind: 'buff',
        buff: stellarEnergy,
        count: 10,
        mode: 'more',
      },
      buff: stellarEnergy,
      stacks: {
        value: 1,
        stat: undefined,
        scaling: stellarEnergy.name,
      },
    },
  ],
  type: 'refine',
  realm: 'pillarCreation',
  currentCooldown: 0,
  upgradeMasteries: {
    perfection: createPerfectionUpgradeMap('perfection', 'empowered'),
    stellarNova: createUpgradeMapSimple(
      'stellarNova',
      'resplendent',
      'Increase stellar nova perfection by <num>{change}%</num>.',
      false,
      {
        mundane: undefined,
        qitouched: undefined,
        empowered: undefined,
        resplendent: 0.15,
        incandescent: 0.3,
        transcendent: 0.45,
      },
      (value: number) => Math.floor(value * 100),
    ),
  },
};

export const stellarActions = [stellarInfusion, stellarRefinement];
