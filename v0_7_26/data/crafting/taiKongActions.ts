import { CraftingBuff, CraftingTechnique } from '../../types';
import { flag } from '../../util/flag';
import {
  createCompletionUpgradeMap,
  createPerfectionUpgradeMap,
  createStacksUpgradeMap,
  createUpgradeMapSimple,
} from './mastery/createUpgradeMap';
import disciplineIcon from '../../assets/techniques/craftingBuffs/SmolderingDiscipline.png';
import hastyIcon from '../../assets/techniques/craftingBuffs/HastyWithdrawal.png';
import furyIcon from '../../assets/techniques/craftingBuffs/HeightenedFury.png';
import rageIcon from '../../assets/techniques/craftingBuffs/BurningRage.png';
import stokeIcon from '../../assets/techniques/crafting/Stoke.png';
import lullIcon from '../../assets/techniques/crafting/Lull.png';
import suppressIcon from '../../assets/techniques/crafting/Suppress.png';
import disciplineTechIcon from '../../assets/techniques/crafting/Discipline.png';

export const smolderingDiscipline: CraftingBuff = {
  name: 'Smoldering Discipline',
  icon: disciplineIcon,
  canStack: false,
  stats: {
    qiCostReduction: {
      value: 30,
      stat: undefined,
      upgradeKey: 'poolReduction',
    },
  },
  effects: [
    {
      kind: 'changeToxicity',
      amount: {
        value: -5,
        stat: undefined,
        upgradeKey: 'toxicityCleanse',
      },
    },
  ],
  onFusion: [
    {
      kind: 'completion',
      amount: {
        value: 0.65,
        stat: 'intensity',
        upgradeKey: 'completion',
      },
    },
  ],
  onRefine: [
    {
      kind: 'perfection',
      amount: {
        value: 0.65,
        stat: 'control',
        upgradeKey: 'perfection',
      },
    },
  ],
  stacks: 1,
  displayLocation: 'avatar',
};

export const hastyWithdrawal: CraftingBuff = {
  name: 'Hasty Withdrawal',
  icon: hastyIcon,
  canStack: false,
  stats: undefined,
  effects: [
    {
      kind: 'completion',
      amount: {
        value: -0.2,
        stat: 'intensity',
        upgradeKey: 'withdrawalPenalty',
      },
    },
  ],
  stacks: 1,
  displayLocation: 'completionLeft',
};

export const heightenedFury: CraftingBuff = {
  name: 'Heightened Fury',
  icon: furyIcon,
  canStack: true,
  stats: undefined,
  effects: [
    {
      kind: 'addStack',
      stacks: {
        value: -1,
        stat: undefined,
      },
    },
  ],
  tooltip: `Increases stacks gained from <name>Stoke</name> by <num>2</num><br>Alters the effects of <name>Rage</name><br>Reduces completion effect by <num>20%</num><br>Reduces perfection effect by <num>20%</num><br>Reduces toxicity effect by <num>50%</num><br>Increases stability effect by <num>30%</num><br>Increases qi pool effect by <num>30%</num><br><br>On any action lose <num>1</num> stack`,
  stacks: 1,
  displayLocation: 'avatar',
};

export const burningRage: CraftingBuff = {
  name: 'Rage',
  icon: rageIcon,
  canStack: true,
  stats: undefined,
  effects: [
    {
      kind: 'changeToxicity',
      amount: {
        value: 2,
        stat: undefined,
        upgradeKey: 'smallToxicity',
        eqn: `(${flag(heightenedFury.name)} ? 0.5 : 1)`,
      },
    },
  ],
  onFusion: [
    {
      kind: 'completion',
      amount: {
        value: 0.5,
        stat: 'intensity',
        upgradeKey: 'smallCompletion',
        eqn: `(${flag(heightenedFury.name)} ? 0.8 : 1)`,
      },
    },
    {
      kind: 'stability',
      amount: {
        value: -3,
        stat: undefined,
        upgradeKey: 'stabilityLoss',
        eqn: `(${flag(heightenedFury.name)} ? 1.3 : 1)`,
      },
    },
  ],
  onRefine: [
    {
      kind: 'perfection',
      amount: {
        value: 0.5,
        stat: 'control',
        upgradeKey: 'smallPerfection',
        eqn: `(${flag(heightenedFury.name)} ? 0.8 : 1)`,
      },
    },
    {
      kind: 'pool',
      amount: {
        value: -10,
        stat: undefined,
        upgradeKey: 'poolLoss',
        eqn: `(${flag(heightenedFury.name)} ? 1.3 : 1)`,
      },
    },
  ],
  stacks: 1,
  displayLocation: 'avatar',
};

export const provoke: CraftingTechnique = {
  name: 'Provoke',
  icon: rageIcon,
  poolCost: 17,
  stabilityCost: 0,
  successChance: 1,
  cooldown: 9999999,
  showCreatesBuff: true,
  effects: [
    {
      kind: 'createBuff',
      buff: burningRage,
      stacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  type: 'support',
  realm: 'pillarCreation',
  currentCooldown: 0,
  upgradeMasteries: {
    smallToxicity: createUpgradeMapSimple(
      'smallToxicity',
      'incandescent',
      `Increase toxicity cleansed by <name>${burningRage.name}</name> by <num>{change}</num>.`,
      false,
      {
        mundane: undefined,
        qitouched: undefined,
        empowered: undefined,
        resplendent: undefined,
        incandescent: 3,
        transcendent: 4,
      },
      (value: number) => value,
    ),
    smallCompletion: createUpgradeMapSimple(
      'smallCompletion',
      'resplendent',
      `Increase completion from <name>${burningRage.name}</name> by <num>{change}%</num>.`,
      true,
      {
        mundane: undefined,
        qitouched: undefined,
        empowered: undefined,
        resplendent: 0.2,
        incandescent: 0.25,
        transcendent: 0.3,
      },
      (change) => Math.floor(change * 100),
    ),
    stabilityLoss: createUpgradeMapSimple(
      'stabilityLoss',
      'incandescent',
      `Reduce stability lost from <name>${burningRage.name}'s</name> fusion actions by <num>{change}</num>.`,
      false,
      {
        mundane: undefined,
        qitouched: undefined,
        empowered: undefined,
        resplendent: undefined,
        incandescent: 1,
        transcendent: 2,
      },
      (value: number) => value,
    ),
    smallPerfection: createUpgradeMapSimple(
      'smallPerfection',
      'resplendent',
      `Increase perfection from <name>${burningRage.name}</name> by <num>{change}%</num>.`,
      true,
      {
        mundane: undefined,
        qitouched: undefined,
        empowered: undefined,
        resplendent: 0.2,
        incandescent: 0.25,
        transcendent: 0.3,
      },
      (change) => Math.floor(change * 100),
    ),
    poolLoss: createUpgradeMapSimple(
      'poolLoss',
      'incandescent',
      `Reduce Qi Pool lost from <name>${burningRage.name}'s</name> refine actions by <num>{change}</num>.`,
      false,
      {
        mundane: undefined,
        qitouched: undefined,
        empowered: undefined,
        resplendent: undefined,
        incandescent: 3,
        transcendent: 6,
      },
      (value: number) => value,
    ),
  },
};

export const stoke: CraftingTechnique = {
  name: 'Stoke',
  icon: stokeIcon,
  poolCost: 19,
  stabilityCost: 10,
  successChance: 1,
  cooldown: 2,
  buffRequirement: {
    buff: burningRage,
    amount: 1,
  },
  effects: [
    {
      kind: 'createBuff',
      buff: burningRage,
      stacks: {
        value: 1,
        stat: undefined,
        upgradeKey: 'stacks',
        eqn: `${flag(heightenedFury.name)} > 0 ? 3 : 1`,
      },
    },
    {
      kind: 'completion',
      amount: {
        value: 0.7,
        stat: 'intensity',
        upgradeKey: 'completion',
      },
    },
  ],
  type: 'fusion',
  realm: 'pillarCreation',
  currentCooldown: 0,
  upgradeMasteries: {
    stacks: createStacksUpgradeMap('stacks', 'empowered', burningRage.name, 1),
    completion: createCompletionUpgradeMap('completion', 'empowered'),
  },
};

export const lull: CraftingTechnique = {
  name: 'Lull',
  icon: lullIcon,
  poolCost: 28,
  stabilityCost: 5,
  successChance: 1,
  cooldown: 2,
  buffRequirement: {
    buff: burningRage,
    amount: 4,
  },
  effects: [
    {
      kind: 'createBuff',
      buff: heightenedFury,
      stacks: {
        value: 3,
        stat: undefined,
        upgradeKey: 'stacks',
      },
    },
    {
      kind: 'consumeBuff',
      buff: burningRage,
      stacks: {
        value: 3,
        stat: undefined,
      },
    },
  ],
  type: 'support',
  realm: 'pillarCreation',
  currentCooldown: 0,
  upgradeMasteries: {
    stacks: createUpgradeMapSimple(
      'stacks',
      'empowered',
      `Increase ${heightenedFury.name} stacks by <num>{change}</num>`,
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
  },
};

export const suppress: CraftingTechnique = {
  name: 'Suppress',
  icon: suppressIcon,
  poolCost: 11,
  stabilityCost: 10,
  successChance: 1,
  cooldown: 0,
  buffRequirement: {
    buff: burningRage,
    amount: 1,
  },
  tooltip: `Increase perfection by {perfection.amount} per <name>${burningRage.name}</name>.<br>Then, gain <num>1</num> stack of <name>${hastyWithdrawal.name}</name> and remove all <name>${burningRage.name}</name>.`,
  effects: [
    {
      kind: 'perfection',
      amount: {
        value: 1.6,
        stat: 'control',
        scaling: burningRage.name,
        upgradeKey: 'perfection',
      },
    },
    {
      kind: 'createBuff',
      buff: hastyWithdrawal,
      stacks: {
        value: 1,
        stat: undefined,
      },
    },
    {
      kind: 'consumeBuff',
      buff: burningRage,
      stacks: {
        value: 1,
        stat: undefined,
        scaling: burningRage.name,
      },
    },
  ],
  type: 'refine',
  realm: 'pillarCreation',
  currentCooldown: 0,
  upgradeMasteries: {
    perfection: createPerfectionUpgradeMap('perfection', 'empowered'),
    withdrawalPenalty: createUpgradeMapSimple(
      'withdrawalPenalty',
      'resplendent',
      `Reduce the completion lost to <name>${hastyWithdrawal.name}</name> by <num>{change}%</num>.`,
      false,
      {
        mundane: undefined,
        qitouched: undefined,
        empowered: undefined,
        resplendent: 0.04,
        incandescent: 0.08,
        transcendent: 0.12,
      },
      (value: number) => Math.floor(value * 100),
    ),
  },
};

export const discipline: CraftingTechnique = {
  name: 'Discipline',
  icon: disciplineTechIcon,
  poolCost: 41,
  stabilityCost: 5,
  successChance: 1,
  cooldown: 0,
  buffRequirement: {
    buff: burningRage,
    amount: 10,
  },
  tooltip: `Gain <num>1</num> stack of <name>${smolderingDiscipline.name}</name> and remove all <name>${burningRage.name}</name>.`,
  effects: [
    {
      kind: 'createBuff',
      buff: smolderingDiscipline,
      stacks: {
        value: 1,
        stat: undefined,
      },
    },
    {
      kind: 'consumeBuff',
      buff: burningRage,
      stacks: {
        value: 1,
        stat: undefined,
        scaling: burningRage.name,
      },
    },
  ],
  type: 'support',
  realm: 'pillarCreation',
  currentCooldown: 0,
  upgradeMasteries: {
    poolReduction: createUpgradeMapSimple(
      'poolReduction',
      'incandescent',
      `Increase <name>${smolderingDiscipline.name}</name> <name>Qi Cost Reduction</name> by <num>{change}%</num>.`,
      false,
      {
        mundane: undefined,
        qitouched: undefined,
        empowered: undefined,
        resplendent: undefined,
        incandescent: 5,
        transcendent: 10,
      },
      (value: number) => value,
    ),
    completion: createCompletionUpgradeMap('completion', 'empowered'),
    perfection: createPerfectionUpgradeMap('perfection', 'empowered'),
  },
};

export const taiKongCraftingActions = [provoke, stoke, lull, suppress, discipline];
