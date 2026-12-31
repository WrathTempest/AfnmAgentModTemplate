import { CauldronItem } from '../../../types';
import { getCraftingEquipmentStats } from '../../../util/bonusPoolPerRealm';
import { harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';
import { stellarEnergy } from '../../crafting/stellarActions';

import icon from '../../../assets/item/cauldron/stellarFurnace.png';

export const stellarFurnace: CauldronItem = {
  kind: 'cauldron',
  stats: getCraftingEquipmentStats(
    'pillarCreation',
    'Late',
    {
      pool: 0.3,
      control: 0.3,
      intensity: 0.3,
    },
    'cauldron',
  ),
  buffs: [
    {
      buff: {
        name: 'Stellar Furnace',
        icon,
        canStack: false,
        stats: undefined,
        effects: [
          {
            kind: 'createBuff',
            buff: stellarEnergy,
            stacks: {
              value: 1,
              stat: undefined,
            },
          },
        ],
        stacks: 1,
        displayLocation: 'none',
      },
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  name: `Stellar Furnace`,
  description:
    'Shimmering with the power of the stars, this cauldron twists any flame that passes through it into a radiant spray of stellar energy. This celestial force is then infused into the materials within, enhancing their properties and imbuing them with a touch of the cosmos.',
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'pillarCreation',
};

export const stellarFurnacePlus: CauldronItem = {
  kind: 'cauldron',
  stats: getCraftingEquipmentStats(
    'pillarCreation',
    'Late',
    {
      pool: 0.35,
      control: 0.35,
      intensity: 0.35,
    },
    'cauldron',
  ),
  buffs: [
    {
      buff: {
        name: 'Stellar Furnace',
        icon,
        canStack: false,
        stats: undefined,
        effects: [
          {
            kind: 'createBuff',
            buff: stellarEnergy,
            stacks: {
              value: 1,
              stat: undefined,
            },
          },
        ],
        stacks: 1,
        displayLocation: 'none',
      },
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  name: `Stellar Furnace+`,
  description:
    'Shimmering with the power of the stars, this cauldron twists any flame that passes through it into a radiant spray of stellar energy. This celestial force is then infused into the materials within, enhancing their properties and imbuing them with a touch of the cosmos.',
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'pillarCreation',
};

export const stellarFurnaceS: CauldronItem = {
  kind: 'cauldron',
  stats: getCraftingEquipmentStats(
    'pillarCreation',
    'Late',
    {
      pool: 0.4,
      control: 0.4,
      intensity: 0.4,
    },
    'cauldron',
  ),
  buffs: [
    {
      buff: {
        name: 'Stellar Furnace',
        icon,
        canStack: false,
        stats: undefined,
        effects: [
          {
            kind: 'createBuff',
            buff: stellarEnergy,
            stacks: {
              value: 1,
              stat: undefined,
            },
          },
        ],
        stacks: 1,
        displayLocation: 'none',
      },
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  name: `Stellar Furnace S`,
  description:
    'Shimmering with the power of the stars, this cauldron twists any flame that passes through it into a radiant spray of stellar energy. This celestial force is then infused into the materials within, enhancing their properties and imbuing them with a touch of the cosmos.',
  icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'pillarCreation',
  upgradeHarmonies: {
    alchemical: harmonyStatUpgrade('stats_intensity', 'Qi Intensity'),
    forge: harmonyStatUpgrade('stats_control', 'Qi Control'),
    resonance: harmonyStatUpgrade('stats_maxpool', 'Max Qi Pool'),
  },
};

export const stellarFurnaceUVI: CauldronItem = {
  kind: 'cauldron',
  stats: getCraftingEquipmentStats(
    'lifeFlourishing',
    'Late',
    {
      pool: 0.4,
      control: 0.4,
      intensity: 0.4,
    },
    'cauldron',
  ),
  buffs: [
    {
      buff: {
        name: 'Stellar Furnace',
        icon,
        canStack: false,
        stats: undefined,
        effects: [
          {
            kind: 'createBuff',
            buff: stellarEnergy,
            stacks: {
              value: 1,
              stat: undefined,
            },
          },
        ],
        stacks: 1,
        displayLocation: 'none',
      },
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  name: `Stellar Furnace U (VI)`,
  description:
    'Shimmering with the power of the stars, this cauldron twists any flame that passes through it into a radiant spray of stellar energy. This celestial force is then infused into the materials within, enhancing their properties and imbuing them with a touch of the cosmos.',
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'lifeFlourishing',
  upgradedFrom: stellarFurnaceS,
  upgradeHarmonies: stellarFurnaceS.upgradeHarmonies,
};

export const stellarFurnaces = [
  stellarFurnace,
  stellarFurnacePlus,
  stellarFurnaceS,
  stellarFurnaceUVI,
];
