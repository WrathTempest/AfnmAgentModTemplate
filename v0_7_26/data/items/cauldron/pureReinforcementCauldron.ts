import { CauldronItem } from '../../../types';
import { harmonyStacksStep, harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';
import { getCraftingEquipmentStats } from '../../../util/bonusPoolPerRealm';

import icon from '../../../assets/item/cauldron/pureReinforcementCauldron.png';
import {
  boundlessReinforcementCauldron,
  boundlessReinforcementCauldronPlus,
  boundlessReinforcementCauldronS,
} from './boundlessReinforcementCauldron';

export const pureReinforcementCauldron: CauldronItem = {
  kind: 'cauldron',
  stats: getCraftingEquipmentStats(
    'coreFormation',
    'Late',
    {
      pool: -0.4,
      control: 0.45,
      intensity: 0.4,
    },
    'cauldron',
  ),
  buffs: [
    {
      buff: {
        name: 'Pure Reinforcement Cauldron',
        icon,
        canStack: true,
        stats: undefined,
        effects: [],
        onStabilize: [
          {
            kind: 'maxStability',
            amount: {
              value: 1,
              stat: undefined,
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
        displayLocation: 'none',
      },
      buffStacks: {
        value: 5,
        stat: undefined,
      },
    },
  ],
  name: `Pure Reinforcement Cauldron`,
  description:
    'The constant flow of qi into a cauldron during a craft causes almost unstoppable degradation of the materials within. This cauldron is designed to counteract that, a formation inscribed into its surface siphoning off the harsh excess of qi before it can cause any damage.',
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'coreFormation',
};

export const pureReinforcementCauldronPlus: CauldronItem = {
  kind: 'cauldron',
  stats: getCraftingEquipmentStats(
    'coreFormation',
    'Late',
    {
      pool: -0.4,
      control: 0.5,
      intensity: 0.45,
    },
    'cauldron',
  ),
  buffs: [
    {
      buff: {
        name: 'Pure Reinforcement Cauldron',
        icon,
        canStack: true,
        stats: undefined,
        effects: [],
        onStabilize: [
          {
            kind: 'maxStability',
            amount: {
              value: 1,
              stat: undefined,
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
        displayLocation: 'none',
      },
      buffStacks: {
        value: 7,
        stat: undefined,
      },
    },
  ],
  name: `Pure Reinforcement Cauldron+`,
  description:
    'The constant flow of qi into a cauldron during a craft causes almost unstoppable degradation of the materials within. This cauldron is designed to counteract that, a formation inscribed into its surface siphoning off the harsh excess of qi before it can cause any damage.',
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'coreFormation',
};

export const pureReinforcementCauldronS: CauldronItem = {
  kind: 'cauldron',
  stats: getCraftingEquipmentStats(
    'coreFormation',
    'Late',
    {
      pool: -0.4,
      control: 0.55,
      intensity: 0.5,
    },
    'cauldron',
  ),
  buffs: [
    {
      buff: {
        name: 'Pure Reinforcement Cauldron',
        icon,
        canStack: true,
        stats: undefined,
        effects: [],
        onStabilize: [
          {
            kind: 'maxStability',
            amount: {
              value: 1,
              stat: undefined,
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
        displayLocation: 'none',
      },
      buffStacks: {
        value: 10,
        stat: undefined,
        upgradeKey: 'buffStacks',
      },
    },
  ],
  name: `Pure Reinforcement Cauldron S`,
  description:
    'The constant flow of qi into a cauldron during a craft causes almost unstoppable degradation of the materials within. This cauldron is designed to counteract that, a formation inscribed into its surface siphoning off the harsh excess of qi before it can cause any damage.',
  icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'coreFormation',
  upgradeHarmonies: {
    forge: harmonyStacksStep('buffStacks', 'Pure Reinforcement Cauldron', 4, {
        step: 3,
        tooltip:
          'Increase <name>Pure Reinforcement Cauldron</name> stacks granted on craft start by <num>{change}</num>',
      }),
    alchemical: harmonyStatUpgrade('stats_control', 'Qi Control'),
    resonance: harmonyStatUpgrade('stats_intensity', 'Qi Intensity'),
  },
};

export const pureReinforcementCauldronU: CauldronItem = {
  kind: 'cauldron',
  stats: getCraftingEquipmentStats(
    'pillarCreation',
    'Late',
    {
      pool: -0.4,
      control: 0.55,
      intensity: 0.5,
    },
    'cauldron',
  ),
  buffs: [
    {
      buff: {
        name: 'Pure Reinforcement Cauldron',
        icon,
        canStack: true,
        stats: undefined,
        effects: [],
        onStabilize: [
          {
            kind: 'maxStability',
            amount: {
              value: 1,
              stat: undefined,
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
        displayLocation: 'none',
      },
      buffStacks: {
        value: 13,
        stat: undefined,
        upgradeKey: 'buffStacks',
      },
    },
  ],
  name: `Pure Reinforcement Cauldron U`,
  description:
    'The constant flow of qi into a cauldron during a craft causes almost unstoppable degradation of the materials within. This cauldron is designed to counteract that, a formation inscribed into its surface siphoning off the harsh excess of qi before it can cause any damage.',
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'pillarCreation',
  upgradedFrom: pureReinforcementCauldronS,
  upgradeHarmonies: pureReinforcementCauldronS.upgradeHarmonies,
};

export const pureReinforcementCauldrons = [
  pureReinforcementCauldron,
  pureReinforcementCauldronPlus,
  pureReinforcementCauldronS,
  pureReinforcementCauldronU,
  boundlessReinforcementCauldron,
  boundlessReinforcementCauldronPlus,
  boundlessReinforcementCauldronS,
];
