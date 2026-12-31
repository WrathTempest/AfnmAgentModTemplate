import { CraftingBuff } from '../../../types/craftingBuff';
import { CauldronItem } from '../../../types/item';
import { getCraftingEquipmentStats } from '../../../util/bonusPoolPerRealm';
import { harmonyStatStep, harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';
import { compoundingPressure } from '../../crafting/pressureActions';

import icon from '../../../assets/item/cauldron/PressureForgeCauldron.png';

const pressureForgeBuff: CraftingBuff = {
  name: 'Pressure Forge',
  icon,
  canStack: false,
  stats: undefined,
  tooltip:
    'On each fusion action, if you have <name>Pressure</name> spend {fusion.[1].amount} <name>Qi Pool</name> to gain <num>1</num> stack of <name>Pressure</name>.',
  effects: [],
  onFusion: [
    {
      kind: 'createBuff',
      buff: compoundingPressure,
      stacks: {
        value: 1,
        stat: undefined,
      },
      condition: {
        kind: 'condition',
        condition: 'pool >= 10 && Pressure >= 1',
      },
    },
    {
      kind: 'pool',
      amount: {
        value: -10,
        stat: undefined,
        upgradeKey: 'pressureCost',
      },
      condition: {
        kind: 'condition',
        condition: 'pool >= 10 && Pressure >= 1',
      },
    },
  ],
  onRefine: [],
  stacks: 1,
  displayLocation: 'none',
};

const description =
  'A heavy black-iron cauldron, double-banded around the rim for stress. The reinforced build holds long, hard sessions without warping, which suits crafters who favour pressure-driven techniques.';

export const pressureForgeCauldron: CauldronItem = {
  kind: 'cauldron',
  stats: getCraftingEquipmentStats(
    'lifeFlourishing',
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
      buff: pressureForgeBuff,
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  name: 'Pressure Forge Cauldron',
  description,
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'lifeFlourishing',
};

export const pressureForgeCauldronPlus: CauldronItem = {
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
      buff: pressureForgeBuff,
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  name: 'Pressure Forge Cauldron+',
  description,
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'lifeFlourishing',
};

export const pressureForgeCauldronS: CauldronItem = {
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
      buff: pressureForgeBuff,
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  name: 'Pressure Forge Cauldron S',
  description,
  icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'lifeFlourishing',
  upgradeHarmonies: {
    enhancingEcho: harmonyStatUpgrade('stats_intensity', 'Qi Intensity'),
    eccentricDecree: harmonyStatUpgrade('stats_control', 'Qi Control'),
    forge: harmonyStatStep('pressureCost', 'Qi Pool', 4, {
        step: 2,
        tooltip:
          'Reduce the <name>Qi Pool</name> cost to build <name>Pressure</name> by <num>{change}</num>',
      }),
  },
};

export const pressureForgeCauldrons = [
  pressureForgeCauldron,
  pressureForgeCauldronPlus,
  pressureForgeCauldronS,
];
