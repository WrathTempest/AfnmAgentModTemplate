import { CauldronItem, CraftingBuff } from '../../../types';
import { getCraftingEquipmentStats } from '../../../util/bonusPoolPerRealm';
import { harmonyStatStep, harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';
import icon from '../../../assets/item/cauldron/qiFloodCauldron.png';

const cauldronDebuff: CraftingBuff = {
  name: 'Qither Flood',
  icon,
  tooltip: `Lose {any.[1].amount} Maximum Stability every <num>{any.[1].condition.count}</num> actions.`,
  canStack: true,
  stats: undefined,
  effects: [
    {
      kind: 'addStack',
      stacks: {
        value: 1,
        stat: undefined,
      },
    },
    {
      kind: 'maxStability',
      amount: {
        value: -1,
        stat: undefined,
      },
      condition: {
        kind: 'buff',
        buff: 'self',
        mode: 'equal',
        count: 7,
        upgradeKey: 'floodInterval',
        tooltipCountOffset: -1,
      },
    },
    {
      kind: 'addStack',
      stacks: {
        value: -1,
        stat: undefined,
        scaling: 'stacks',
        additiveEqn: '1',
      },
      condition: {
        kind: 'buff',
        buff: 'self',
        mode: 'equal',
        count: 7,
        upgradeKey: 'floodInterval',
      },
    },
  ],
  stacks: 1,
  displayLocation: 'avatar',
};

export const qiFloodCauldron: CauldronItem = {
  kind: 'cauldron',
  stats: getCraftingEquipmentStats(
    'pillarCreation',
    'Late',
    { pool: 2.1, control: 0.1, intensity: 0.25 },
    'cauldron',
  ),
  buffs: [
    {
      buff: cauldronDebuff,
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  name: 'Qi Flood Cauldron',
  description:
    "The qither flooded beasts this cauldron is made from continue to condense and gather qither from the world and beyond, even following their demise. These materials are ground into a fine dust before being mixed with energy dense waters and concotions to form the moldable material that will make up its walls. The heating of this material blasts everything into a hard shell, locking in its wonderous effects. Use of this cauldron allows a continuous pool of highly dense qither to be available for the user. However, many delicate crafts cannot sustain such intense qither, so care must be taken to ensure stability is at the forefront of the user's mind.",
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'pillarCreation',
};

export const qiFloodCauldronPlus: CauldronItem = {
  kind: 'cauldron',
  stats: getCraftingEquipmentStats(
    'pillarCreation',
    'Late',
    { pool: 2.6, control: 0.15, intensity: 0.3 },
    'cauldron',
  ),
  buffs: [
    {
      buff: cauldronDebuff,
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  name: 'Qi Flood Cauldron+',
  description:
    "The qither flooded beasts this cauldron is made from continue to condense and gather qither from the world and beyond, even following their demise. These materials are ground into a fine dust before being mixed with energy dense waters and concotions to form the moldable material that will make up its walls. The heating of this material blasts everything into a hard shell, locking in its wonderous effects. Use of this cauldron allows a continuous pool of highly dense qither to be available for the user. However, many delicate crafts cannot sustain such intense qither, so care must be taken to ensure stability is at the forefront of the user's mind.",
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'pillarCreation',
};

export const qiFloodCauldronS: CauldronItem = {
  kind: 'cauldron',
  stats: getCraftingEquipmentStats(
    'pillarCreation',
    'Late',
    { pool: 3, control: 0.2, intensity: 0.4 },
    'cauldron',
  ),
  buffs: [
    {
      buff: cauldronDebuff,
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  name: 'Qi Flood Cauldron S',
  description:
    "The qither flooded beasts this cauldron is made from continue to condense and gather qither from the world and beyond, even following their demise. These materials are ground into a fine dust before being mixed with energy dense waters and concotions to form the moldable material that will make up its walls. The heating of this material blasts everything into a hard shell, locking in its wonderous effects. Use of this cauldron allows a continuous pool of highly dense qither to be available for the user. However, many delicate crafts cannot sustain such intense qither, so care must be taken to ensure stability is at the forefront of the user's mind.",
  icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'pillarCreation',
  upgradeHarmonies: {
    inscription: harmonyStatUpgrade('stats_intensity', 'Qi Intensity'),
    resonance: harmonyStatUpgrade('stats_control', 'Qi Control'),
    forge: harmonyStatUpgrade('stats_maxpool', 'Max Qi Pool'),
    eccentricDecree: harmonyStatStep('floodInterval', 'Qither Flood Interval', 8, {
      step: 1,
      tooltip:
        'Increase the number of actions between <name>Qither Flood</name> losses by <num>{change}</num>',
    }),
  },
};

export const qiFloodCauldronUVI: CauldronItem = {
  kind: 'cauldron',
  stats: getCraftingEquipmentStats(
    'lifeFlourishing',
    'Late',
    { pool: 3, control: 0.2, intensity: 0.4 },
    'cauldron',
  ),
  buffs: [
    {
      buff: cauldronDebuff,
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  name: 'Qi Flood Cauldron U (VI)',
  description:
    "The qither flooded beasts this cauldron is made from continue to condense and gather qither from the world and beyond, even following their demise. These materials are ground into a fine dust before being mixed with energy dense waters and concotions to form the moldable material that will make up its walls. The heating of this material blasts everything into a hard shell, locking in its wonderous effects. Use of this cauldron allows a continuous pool of highly dense qither to be available for the user. However, many delicate crafts cannot sustain such intense qither, so care must be taken to ensure stability is at the forefront of the user's mind.",
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'lifeFlourishing',
  upgradedFrom: qiFloodCauldronS,
  upgradeHarmonies: qiFloodCauldronS.upgradeHarmonies,
};

export const qiFloodCauldrons = [
  qiFloodCauldron,
  qiFloodCauldronPlus,
  qiFloodCauldronS,
  qiFloodCauldronUVI,
];
