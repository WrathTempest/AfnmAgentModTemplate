import { CraftingBuff } from '../../../types/craftingBuff';
import { CauldronItem } from '../../../types/item';
import { harmonyStacksStep, harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';
import { getCraftingEquipmentStats } from '../../../util/bonusPoolPerRealm';

import icon from '../../../assets/item/cauldron/pressureCauldron.png';

const buff: CraftingBuff = {
  name: 'Intense Pressure',
  icon,
  canStack: true,
  stats: {
    control: {
      value: 0.15,
      stat: 'control',
      scaling: 'stacks',
      upgradeKey: 'buffControl',
    },
    intensity: {
      value: 0.15,
      stat: 'intensity',
      scaling: 'stacks',
      upgradeKey: 'buffIntensity',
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
};

export const pressureCauldron: CauldronItem = {
  kind: 'cauldron',
  stats: getCraftingEquipmentStats(
    'coreFormation',
    'Late',
    {
      pool: 0,
      control: 0.3,
      intensity: 0.45,
    },
    'cauldron',
  ),
  buffs: [
    {
      buff: buff,
      buffStacks: {
        value: 6,
        stat: undefined,
      },
    },
  ],
  name: `Pressure Cauldron`,
  description:
    'A cauldron that utilizes the intense pressures exerted by the materials of the Shugou chasm to forcefully complete a craft. Though this approach can be effective, it requires decisive action and a steady hand, meaning few can use its power effectively.',
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'coreFormation',
};

export const pressureCauldronPlus: CauldronItem = {
  kind: 'cauldron',
  stats: getCraftingEquipmentStats(
    'coreFormation',
    'Late',
    {
      pool: 0,
      control: 0.35,
      intensity: 0.5,
    },
    'cauldron',
  ),
  buffs: [
    {
      buff: buff,
      buffStacks: {
        value: 8,
        stat: undefined,
      },
    },
  ],
  name: `Pressure Cauldron+`,
  description:
    'A cauldron that utilizes the intense pressures exerted by the materials of the Shugou chasm to forcefully complete a craft. Though this approach can be effective, it requires decisive action and a steady hand, meaning few can use its power effectively.',
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'coreFormation',
};

export const pressureCauldronS: CauldronItem = {
  kind: 'cauldron',
  stats: getCraftingEquipmentStats(
    'coreFormation',
    'Late',
    {
      pool: 0,
      control: 0.4,
      intensity: 0.55,
    },
    'cauldron',
  ),
  buffs: [
    {
      buff: buff,
      buffStacks: {
        value: 10,
        stat: undefined,
        upgradeKey: 'startStacks',
      },
    },
  ],
  name: `Pressure Cauldron S`,
  description:
    'A cauldron that utilizes the intense pressures exerted by the materials of the Shugou chasm to forcefully complete a craft. Though this approach can be effective, it requires decisive action and a steady hand, meaning few can use its power effectively.',
  icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'coreFormation',
  upgradeHarmonies: {
    eccentricDecree: harmonyStatUpgrade('buffIntensity', 'Qi Intensity', {
        tooltip: `Increase <name>${buff.name}</name>'s <name>Qi Intensity</name> per stack by <num>{change}%</num>`,
      }),
    enhancingEcho: harmonyStatUpgrade('stats_control', 'Qi Control'),
    forge: harmonyStatUpgrade('stats_intensity', 'Qi Intensity'),
    inscription: harmonyStacksStep('startStacks', buff.name, 5, {
        step: 3,
        tooltip:
          'Increase <name>{buff}</name> stacks granted on craft start by <num>{change}</num>',
      }),
    resonance: harmonyStatUpgrade('buffControl', 'Qi Control', {
        tooltip: `Increase <name>${buff.name}</name>'s <name>Qi Control</name> per stack by <num>{change}%</num>`,
      }),
  },
};

export const pressureCauldronUV: CauldronItem = {
  kind: 'cauldron',
  stats: getCraftingEquipmentStats(
    'pillarCreation',
    'Late',
    {
      pool: 0,
      control: 0.4,
      intensity: 0.55,
    },
    'cauldron',
  ),
  buffs: [
    {
      buff: buff,
      buffStacks: {
        value: 10,
        stat: undefined,
        upgradeKey: 'startStacks',
      },
    },
  ],
  name: `Pressure Cauldron U (V)`,
  description:
    'A cauldron that utilizes the intense pressures exerted by the materials of the Shugou chasm to forcefully complete a craft. Though this approach can be effective, it requires decisive action and a steady hand, meaning few can use its power effectively.',
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'pillarCreation',
  upgradedFrom: pressureCauldronS,
  upgradeHarmonies: pressureCauldronS.upgradeHarmonies,
};

export const pressureCauldrons = [
  pressureCauldron,
  pressureCauldronPlus,
  pressureCauldronS,
  pressureCauldronUV,
];
