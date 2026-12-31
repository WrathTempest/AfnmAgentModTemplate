import { CauldronItem, CraftingBuff } from '../../../types';
import { getCraftingEquipmentStats } from '../../../util/bonusPoolPerRealm';
import { harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';
import icon from '../../../assets/item/cauldron/rotaryBlendCauldron.png';
import vigorIcon from '../../../assets/item/cauldron/cauldronBuffs/vigor.png';
import precisionIcon from '../../../assets/item/cauldron/cauldronBuffs/precision.png';

const intensityBuff: CraftingBuff = {
  name: 'Vigor',
  icon: vigorIcon,
  canStack: true,
  stats: {
    intensity: {
      value: 0.05,
      stat: 'intensity',
      scaling: 'stacks',
      upgradeKey: 'vigorIntensity',
      max: {
        value: 1,
        stat: 'intensity',
      },
    },
  },
  effects: [
    {
      kind: 'completion',
      amount: {
        value: 0.25,
        stat: 'intensity',
        scaling: 'stacks',
        max: {
          value: 5,
          stat: 'intensity',
        },
      },
    },
  ],
  stacks: 1,
  displayLocation: 'completionLeft',
};

const controlBuff: CraftingBuff = {
  name: 'Precision',
  icon: precisionIcon,
  canStack: true,
  stats: {
    control: {
      value: 0.05,
      stat: 'control',
      scaling: 'stacks',
      upgradeKey: 'precisionControl',
      max: {
        value: 1,
        stat: 'control',
      },
    },
  },
  effects: [
    {
      kind: 'perfection',
      amount: {
        value: 0.25,
        stat: 'control',
        scaling: 'stacks',
        max: {
          value: 5,
          stat: 'control',
        },
      },
    },
  ],
  stacks: 1,
  displayLocation: 'perfectionLeft',
};

const cauldronBuff: CraftingBuff = {
  name: 'Internal Rotation',
  icon: icon,
  canStack: false,
  stats: undefined,
  stacks: 1,
  effects: [],
  tooltip: `On fusion actions gain <name>Vigor</name>. Additionally, convert all <name>Precision</name> to <name>Vigor</name>.<br>On refine actions gain <name>Precision</name>. Additionally, convert all <name>Vigor</name> to <name>Precision</name>.`,
  onFusion: [
    {
      kind: 'createBuff',
      buff: intensityBuff,
      stacks: {
        value: 1,
        stat: undefined,
      },
    },
    {
      kind: 'createBuff',
      condition: {
        kind: 'buff',
        buff: controlBuff,
        mode: 'more',
        count: 0,
      },
      buff: intensityBuff,
      stacks: {
        value: 1,
        stat: undefined,
        scaling: controlBuff.name,
      },
    },
    {
      kind: 'createBuff',
      condition: {
        kind: 'buff',
        buff: controlBuff,
        mode: 'more',
        count: 0,
      },
      buff: controlBuff,
      stacks: {
        value: -1,
        stat: undefined,
        scaling: controlBuff.name,
      },
    },
  ],
  onRefine: [
    {
      kind: 'createBuff',
      buff: controlBuff,
      stacks: {
        value: 1,
        stat: undefined,
      },
    },
    {
      kind: 'createBuff',
      condition: {
        kind: 'buff',
        buff: intensityBuff,
        mode: 'more',
        count: 0,
      },
      buff: controlBuff,
      stacks: {
        value: 1,
        stat: undefined,
        scaling: intensityBuff.name,
      },
    },
    {
      kind: 'createBuff',
      condition: {
        kind: 'buff',
        buff: intensityBuff,
        mode: 'more',
        count: 0,
      },
      buff: intensityBuff,
      stacks: {
        value: -1,
        stat: undefined,
        scaling: intensityBuff.name,
      },
    },
  ],
  displayLocation: 'avatar',
};

export const rotaryBlendCauldron: CauldronItem = {
  kind: 'cauldron',
  buffs: [{ buff: cauldronBuff, buffStacks: { value: 1, stat: undefined } }],
  stats: getCraftingEquipmentStats(
    'lifeFlourishing',
    'Late',
    { pool: 0.48, control: 0.17, intensity: 0.13 },
    'cauldron',
  ),
  name: 'Rotary Blend Cauldron',
  description:
    "Devised during the peak of the Lin empire, when the heavens became the focal point of all study. The novel concept of folding an extreme directly to its counter was pursued in all disciplines. Researchers devised this cauldron to rotate between the extremes during a craft and refine products to their peak. The success this cauldron brought is cited for much of the strength the empire achieved. As such, many philosophers wondered. 'If mimicking celestial rules works, what of the other schools?' Unfortunately, practicing other schools during the reign of the Lin was a dangerous endeavor, so records of similar success are scant at best.",
  icon: icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'lifeFlourishing',
};

export const rotaryBlendCauldronPlus: CauldronItem = {
  kind: 'cauldron',
  buffs: [{ buff: cauldronBuff, buffStacks: { value: 1, stat: undefined } }],
  stats: getCraftingEquipmentStats(
    'lifeFlourishing',
    'Late',
    { pool: 0.54, control: 0.19, intensity: 0.15 },
    'cauldron',
  ),
  name: 'Rotary Blend Cauldron+',
  description:
    "Devised during the peak of the Lin empire, when the heavens became the focal point of all study. The novel concept of folding an extreme directly to its counter was pursued in all disciplines. Researchers devised this cauldron to rotate between the extremes during a craft and refine products to their peak. The success this cauldron brought is cited for much of the strength the empire achieved. As such, many philosophers wondered. 'If mimicking celestial rules works, what of the other schools?' Unfortunately, practicing other schools during the reign of the Lin was a dangerous endeavor, so records of similar success are scant at best.",
  icon: icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'lifeFlourishing',
};

export const rotaryBlendCauldronS: CauldronItem = {
  kind: 'cauldron',
  buffs: [{ buff: cauldronBuff, buffStacks: { value: 1, stat: undefined } }],
  stats: getCraftingEquipmentStats(
    'lifeFlourishing',
    'Late',
    { pool: 0.59, control: 0.23, intensity: 0.2 },
    'cauldron',
  ),
  name: 'Rotary Blend Cauldron S',
  description:
    "Devised during the peak of the Lin empire, when the heavens became the focal point of all study. The novel concept of folding an extreme directly to its counter was pursued in all disciplines. Researchers devised this cauldron to rotate between the extremes during a craft and refine products to their peak. The success this cauldron brought is cited for much of the strength the empire achieved. As such, many philosophers wondered. 'If mimicking celestial rules works, what of the other schools?' Unfortunately, practicing other schools during the reign of the Lin was a dangerous endeavor, so records of similar success are scant at best.",
  icon: icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'lifeFlourishing',
  upgradeHarmonies: {
    forge: harmonyStatUpgrade('stats_intensity', 'Qi Intensity'),
    alchemical: harmonyStatUpgrade('stats_control', 'Qi Control'),
    resonance: harmonyStatUpgrade('stats_maxpool', 'Max Qi Pool'),
    enhancingEcho: harmonyStatUpgrade('vigorIntensity', 'Qi Intensity', {
        tooltip:
          "Increase <name>Vigor</name>'s <name>Qi Intensity</name> per stack by <num>{change}%</num>",
      }),
    eccentricDecree: harmonyStatUpgrade('precisionControl', 'Qi Control', {
        tooltip:
          "Increase <name>Precision</name>'s <name>Qi Control</name> per stack by <num>{change}%</num>",
      }),
  },
};

export const rotaryBlendCauldrons = [
  rotaryBlendCauldron,
  rotaryBlendCauldronPlus,
  rotaryBlendCauldronS,
];
