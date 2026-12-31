import { CauldronItem } from '../../../types/item';
import { CraftingBuff } from '../../../types';
import { getCraftingEquipmentStats } from '../../../util/bonusPoolPerRealm';
import { harmonyStacksStep, harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';

import icon from '../../../assets/item/cauldron/voidPressureCauldron.png';

// Void Compression Cauldron: LF evolution of the Pressure Cauldron.
// Starts with a pool of stacks. Each refine action consumes one stack and grants
// a burst of control + intensity for that refine only.
//
// Unlike the Pressure Cauldron (which drains per craft action), this one only fires
// on refine. Refine-heavy sequences get the full benefit; builds that rarely refine
// won't use it efficiently. Rewards deliberate refine timing.

const voidCompressionBuff: CraftingBuff = {
  name: 'Void Compression',
  icon,
  canStack: true,
  stats: {
    control: {
      value: 0.2,
      stat: 'control',
      scaling: 'stacks',
      upgradeKey: 'voidControl',
    },
    intensity: {
      value: 0.2,
      stat: 'intensity',
      scaling: 'stacks',
      upgradeKey: 'voidIntensity',
    },
  },
  effects: [],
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
  displayLocation: 'none',
};

export const voidCompressionCauldron: CauldronItem = {
  kind: 'cauldron',
  stats: getCraftingEquipmentStats(
    'lifeFlourishing',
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
      buff: voidCompressionBuff,
      buffStacks: {
        value: 8,
        stat: undefined,
      },
    },
  ],
  name: 'Void Compression Cauldron',
  description:
    "Forged from the densest materials of the Shugou Chasm's lowest passages, this cauldron holds void qi under permanent compression. During a craft, each time the artisan applies refinement pressure, the cauldron releases a stored charge of that compression into the process, sharpening both control and intensity for that action. Once the stored charges are spent the cauldron works like any other.",
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'lifeFlourishing',
};

export const voidCompressionCauldronPlus: CauldronItem = {
  kind: 'cauldron',
  stats: getCraftingEquipmentStats(
    'lifeFlourishing',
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
      buff: voidCompressionBuff,
      buffStacks: {
        value: 10,
        stat: undefined,
      },
    },
  ],
  name: 'Void Compression Cauldron+',
  description:
    "Forged from the densest materials of the Shugou Chasm's lowest passages, this cauldron holds void qi under permanent compression. During a craft, each time the artisan applies refinement pressure, the cauldron releases a stored charge of that compression into the process, sharpening both control and intensity for that action. Once the stored charges are spent the cauldron works like any other.",
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'lifeFlourishing',
};

export const voidCompressionCauldronS: CauldronItem = {
  kind: 'cauldron',
  stats: getCraftingEquipmentStats(
    'lifeFlourishing',
    'Late',
    {
      pool: 0,
      control: 0.45,
      intensity: 0.6,
    },
    'cauldron',
  ),
  buffs: [
    {
      buff: voidCompressionBuff,
      buffStacks: {
        value: 12,
        stat: undefined,
        upgradeKey: 'startStacks',
      },
    },
  ],
  name: 'Void Compression Cauldron S',
  description:
    "Forged from the densest materials of the Shugou Chasm's lowest passages, this cauldron holds void qi under permanent compression. During a craft, each time the artisan applies refinement pressure, the cauldron releases a stored charge of that compression into the process, sharpening both control and intensity for that action. Once the stored charges are spent the cauldron works like any other.",
  icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'lifeFlourishing',
  upgradeHarmonies: {
    resonance: harmonyStatUpgrade('stats_intensity', 'Qi Intensity'),
    forge: harmonyStatUpgrade('stats_control', 'Qi Control'),
    inscription: harmonyStacksStep('startStacks', 'Void Compression', 5, {
        step: 3,
        tooltip:
          'Increase the <name>Void Compression</name> charges granted on craft start by <num>{change}</num>',
      }),
    enhancingEcho: harmonyStatUpgrade('voidIntensity', 'Qi Intensity', {
        tooltip:
          "Increase <name>Void Compression</name>'s <name>Qi Intensity</name> per charge by <num>+{change}%</num>",
      }),
    eccentricDecree: harmonyStatUpgrade('voidControl', 'Qi Control', {
        tooltip:
          "Increase <name>Void Compression</name>'s <name>Qi Control</name> per charge by <num>+{change}%</num>",
      }),
  },
};

export const voidCompressionCauldrons = [
  voidCompressionCauldron,
  voidCompressionCauldronPlus,
  voidCompressionCauldronS,
];
