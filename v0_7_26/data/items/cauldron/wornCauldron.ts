import { CauldronItem } from '../../../types/item';

import icon from '../../../assets/item/cauldron/worncauldron.png';
import refinedIcon from '../../../assets/item/cauldron/refinedCauldron.png';
import refineII from '../../../assets/item/cauldron/refinedCauldronII.png';
import refineIII from '../../../assets/item/cauldron/refinedCauldronIII.png';
import refineIV from '../../../assets/item/cauldron/refinedCauldronIV.png';
import refineV from '../../../assets/item/cauldron/refinedCauldronV.png';
import refineVI from '../../../assets/item/cauldron/refinedCauldronVI.png';
import { getCraftingEquipmentStats } from '../../../util/bonusPoolPerRealm';
import { harmonyStatStep, harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';
import { CraftingBuff } from '../../../types';

export const wornCauldron: CauldronItem = {
  kind: 'cauldron',
  name: 'Worn Cauldron',
  description:
    'An alchemy cauldron that is worn from years of use. The spirit of its once-youthful bearer radiates from its core. With a practiced hand, restoration may be possible.',
  icon: icon,
  stats: getCraftingEquipmentStats(
    'bodyForging',
    'Middle',
    { pool: 0.4, control: 0.6, intensity: 0 },
    'cauldron',
  ),
  stacks: 1,
  rarity: 'mundane',
  realm: 'mundane',
  valueTier: 0,
};

export const refinedCauldron: CauldronItem = {
  kind: 'cauldron',
  name: 'Refined Cauldron',
  description:
    "An alchemy cauldron that has had it's core re-refined and it's spirit revitalized. It's years of use imbued it with energies that assist in empowering all manners of productions. Continued use will only further empower these effects.",
  icon: refinedIcon,
  stats: getCraftingEquipmentStats(
    'bodyForging',
    'Middle',
    { pool: 0.5, control: 0.85, intensity: 1.5 },
    'cauldron',
  ),
  stacks: 1,
  rarity: 'incandescent',
  realm: 'bodyForging',
  upgradedFrom: wornCauldron,
  valueTier: 0,
  minimumPotential: 2,
  upgradeHarmonies: {
    enhancingEcho: harmonyStatUpgrade('stats_intensity', 'Qi Intensity'),
    eccentricDecree: harmonyStatUpgrade('stats_control', 'Qi Control'),
  },
};

const moBuff: CraftingBuff = {
  name: 'Scattered Cauldron Construct',
  icon: refineII,
  canStack: true,
  stats: {
    intensity: {
      value: 0.01,
      stat: 'intensity',
      scaling: 'stacks',
      max: {
        value: 0.5,
        stat: 'intensity',
      },
    },
  },
  effects: [],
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
  displayLocation: 'none',
};

export const refinedCauldronII: CauldronItem = {
  kind: 'cauldron',
  name: 'Refined Cauldron (II)',
  description:
    "An alchemy cauldron that has had it's spirit further revitalized. Showing weak signs of awakening, it can now assist it's user slightly during crafts. It's years of use imbued it with energies that assist in empowering all manners of productions. Continued use will only further empower these effects.",
  icon: refineII,
  stats: getCraftingEquipmentStats(
    'meridianOpening',
    'Middle',
    { pool: 0.4, control: 0.6, intensity: 1.2 },
    'cauldron',
  ),
  buffs: [
    {
      buff: moBuff,
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  stacks: 1,
  rarity: 'incandescent',
  realm: 'meridianOpening',
  upgradedFrom: refinedCauldron,
  valueTier: 0,
  minimumPotential: 3,
  upgradeHarmonies: refinedCauldron.upgradeHarmonies,
};

const qcBuff: CraftingBuff = {
  name: 'Waking Cauldron Construct',
  icon: refineIII,
  canStack: true,
  tooltip: `On fusion or refine actions gain a stack.`,
  stats: {
    intensity: {
      value: 0.01,
      stat: 'intensity',
      scaling: 'stacks',
      max: {
        value: 0.5,
        stat: 'intensity',
      },
    },
    control: {
      value: 0.01,
      stat: 'control',
      scaling: 'stacks',
      max: {
        value: 0.5,
        stat: 'control',
      },
    },
  },
  effects: [],
  onFusion: [
    {
      kind: 'addStack',
      stacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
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
  displayLocation: 'none',
};

export const refinedCauldronIII: CauldronItem = {
  kind: 'cauldron',
  name: 'Refined Cauldron (III)',
  description:
    "An alchemy cauldron that has had its weak spirit infused greatly. Showing clear signs of awakening, it assists its user during crafts. Its years of use imbued it with energies that assist in empowering all manners of productions. Continued use will only further empower these effects.",
  icon: refineIII,
  stats: getCraftingEquipmentStats(
    'qiCondensation',
    'Middle',
    { pool: 0.55, control: 0.5, intensity: 1 },
    'cauldron',
  ),
  buffs: [
    {
      buff: qcBuff,
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  stacks: 1,
  rarity: 'incandescent',
  realm: 'qiCondensation',
  upgradedFrom: refinedCauldronII,
  valueTier: 0,
  minimumPotential: 4,
  upgradeHarmonies: refinedCauldron.upgradeHarmonies,
};

const cfBuff: CraftingBuff = {
  name: 'Weak Cauldron Construct',
  icon: refineIV,
  canStack: true,
  tooltip: `Qi Cost Reduction is <num>inactive</num> until reaching <num>20</num> stacks.<br>On fusion and refine actions gain a stack.`,
  stats: {
    intensity: {
      value: 0.01,
      stat: 'intensity',
      scaling: 'stacks',
      max: {
        value: 0.5,
        stat: 'intensity',
      },
    },
    control: {
      value: 0.01,
      stat: 'control',
      scaling: 'stacks',
      max: {
        value: 0.5,
        stat: 'control',
      },
    },
    qiCostReduction: {
      value: 10,
      stat: undefined,
      eqn: `stacks >= 20`,
    },
  },
  effects: [],
  onFusion: [
    {
      kind: 'addStack',
      stacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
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
  displayLocation: 'none',
};

export const refinedCauldronIV: CauldronItem = {
  kind: 'cauldron',
  name: 'Refined Cauldron (IV)',
  description:
    "An alchemy cauldron that has had it's weak spirit awoken. Given it's recent awakening it is still weak, but it's productivity is far greater than when it was inactive. It's years of use imbued it with energies that assist in empowering all manners of productions. Continued use will only further empower these effects.",
  icon: refineIV,
  stats: getCraftingEquipmentStats(
    'coreFormation',
    'Middle',
    { pool: 0.6, control: 0.45, intensity: 1 },
    'cauldron',
  ),
  buffs: [
    {
      buff: cfBuff,
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  stacks: 1,
  rarity: 'incandescent',
  realm: 'coreFormation',
  upgradedFrom: refinedCauldronIII,
  valueTier: 0,
  minimumPotential: 5,
  upgradeHarmonies: refinedCauldron.upgradeHarmonies,
};

const pcBuff: CraftingBuff = {
  name: 'Spirit Cauldron Construct',
  icon: refineV,
  canStack: true,
  tooltip: `Qi Cost Reduction is <num>inactive</num> until reaching <num>20</num> stacks.<br>On fusion and refine actions gain a stack.`,
  stats: {
    intensity: {
      value: 0.015,
      stat: 'intensity',
      scaling: 'stacks',
      max: {
        value: 0.75,
        stat: 'intensity',
      },
    },
    control: {
      value: 0.015,
      stat: 'control',
      scaling: 'stacks',
      max: {
        value: 0.75,
        stat: 'control',
      },
    },
    qiCostReduction: {
      value: 15,
      stat: undefined,
      eqn: `stacks >= 20`,
    },
  },
  effects: [],
  onFusion: [
    {
      kind: 'addStack',
      stacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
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
  displayLocation: 'none',
};

export const refinedCauldronV: CauldronItem = {
  kind: 'cauldron',
  name: 'Refined Cauldron (V)',
  description:
    "An alchemy cauldron that has had it's spirit fully revitalized. The dedication spent restoring this once old cauldron has forged a deep and unshakeable bond. The spirit construct within has had years of imbued materials and energies that assist in empowering all manners of productions. Continued use will only further empower these effects.",
  icon: refineV,
  stats: getCraftingEquipmentStats(
    'pillarCreation',
    'Middle',
    { pool: 0.6, control: 0.45, intensity: 1 },
    'cauldron',
  ),
  buffs: [
    {
      buff: pcBuff,
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  stacks: 1,
  rarity: 'incandescent',
  realm: 'pillarCreation',
  upgradedFrom: refinedCauldronIV,
  valueTier: 0,
  minimumPotential: 6,
  upgradeHarmonies: refinedCauldron.upgradeHarmonies,
};

const lfBuff: CraftingBuff = {
  name: 'Autonomous Spirit Cauldron Construct',
  icon: refineVI,
  canStack: true,
  tooltip: `Qi Cost Reduction is <num>inactive</num> until reaching <num>10</num> stacks.<br>On fusion and refine actions gain a stack.`,
  stats: {
    intensity: {
      value: 0.03,
      stat: 'intensity',
      scaling: 'stacks',
      max: {
        value: 0.75,
        stat: 'intensity',
      },
      // The Refined Cauldron (VI) harmonies influence this buff rather than
      // the cauldron's base stats. Tag each per-stack value so the upgrade
      // walk (see applyUpgradeWalk in harmonyAugment) can reach them through
      // its `upgradeKey`-tagged child object.
      upgradeKey: 'cauldronConstructIntensity',
    },
    control: {
      value: 0.03,
      stat: 'control',
      scaling: 'stacks',
      max: {
        value: 0.75,
        stat: 'control',
      },
      upgradeKey: 'cauldronConstructControl',
    },
    qiCostReduction: {
      value: 15,
      stat: undefined,
      eqn: `stacks >= 10`,
      upgradeKey: 'cauldronConstructPoolCost',
    },
  },
  effects: [],
  onFusion: [
    {
      kind: 'addStack',
      stacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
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
  displayLocation: 'none',
};

export const refinedCauldronVI: CauldronItem = {
  kind: 'cauldron',
  name: 'Refined Cauldron (VI)',
  description:
    "An alchemy cauldron that's spirit has advanced to control many tasks on it's own. The dedication spent restoring this once old cauldron has forged a deep and unshakeable bond. The spirit construct utilizes the years of imbued materials and energies to empower all manners of productions. Continued use will only further empower these effects.",
  icon: refineVI,
  stats: getCraftingEquipmentStats(
    'lifeFlourishing',
    'Middle',
    { pool: 0.6, control: 0.45, intensity: 1 },
    'cauldron',
  ),
  buffs: [
    {
      buff: lfBuff,
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  stacks: 1,
  rarity: 'incandescent',
  realm: 'lifeFlourishing',
  upgradedFrom: refinedCauldronV,
  valueTier: 0,
  minimumPotential: 7,
  // The base `refinedCauldron.upgradeHarmonies` keys (`stats_intensity`,
  // `stats_control`, `stats_maxpool`) only ever multiply the cauldron's base
  // crafting stats and never reach the per-stack values on this tier's buff,
  // leaving the Autonomous Spirit Cauldron Construct completely untouched
  // (issue #7853). Override the three harmonies to target the buff directly:
  //   - Enhancing Echo scales the buff's per-stack Intensity by 20% per 4★.
  //   - Eccentric Decree scales the per-stack Control by 20% per 4★.
  //   - Forge adds one point to the Qi Cost Reduction per 4★.
  upgradeHarmonies: {
    enhancingEcho: harmonyStatUpgrade('cauldronConstructIntensity', 'Qi Intensity', {
        tooltip:
          "Increase <name>Autonomous Spirit Cauldron Construct</name>'s <name>Qi Intensity</name> per stack by <num>{change}%</num>",
      }),
    eccentricDecree: harmonyStatUpgrade('cauldronConstructControl', 'Qi Control', {
        tooltip:
          "Increase <name>Autonomous Spirit Cauldron Construct</name>'s <name>Qi Control</name> per stack by <num>{change}%</num>",
      }),
    forge: harmonyStatStep('cauldronConstructPoolCost', 'Qi Cost Reduction', 4, {
        step: 1,
        tooltip:
          "Increase <name>Autonomous Spirit Cauldron Construct</name>'s <name>Qi Cost Reduction</name> by <num>{change}%</num>",
      }),
  },
};

export const wornCauldrons = [
  wornCauldron,
  refinedCauldron,
  refinedCauldronII,
  refinedCauldronIII,
  refinedCauldronIV,
  refinedCauldronV,
  refinedCauldronVI,
];
