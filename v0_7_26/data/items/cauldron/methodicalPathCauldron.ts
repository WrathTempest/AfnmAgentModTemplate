import { CauldronItem } from '../../../types';
import { getCraftingEquipmentStats } from '../../../util/bonusPoolPerRealm';
import { harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';

import icon from '../../../assets/item/cauldron/methodicalPathCauldron.png';

export const methodicalPathCauldron: CauldronItem = {
  kind: 'cauldron',
  stats: getCraftingEquipmentStats(
    'pillarCreation',
    'Late',
    {
      pool: 0.5,
      control: 0.2,
      intensity: 0.2,
    },
    'cauldron',
  ),
  buffs: [
    {
      buff: {
        name: 'Methodical Path Cauldron',
        icon,
        canStack: false,
        stats: undefined,
        tooltip: 'Support actions grant <name>Methodical Enhancement</name> to the next action.',
        effects: [],
        onSupport: [
          {
            kind: 'createBuff',
            buff: {
              name: 'Methodical Enhancement',
              icon,
              canStack: true,
              stats: {
                control: {
                  value: 0.5,
                  stat: 'control',
                },
                intensity: {
                  value: 0.5,
                  stat: 'intensity',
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
              stacks: 1,
              displayLocation: 'none',
            },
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
  name: `Methodical Path Cauldron`,
  description:
    'Where some crafters rush headlong into a fusion, it is those that pause to think that produce the most sublime of results. This cauldron is designed just for them, allowing its user to infuse a moment of clarity into their craft, allowing specific actions to strike with many times the effectiveness they otherwise would.',
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'pillarCreation',
};

export const methodicalPathCauldronPlus: CauldronItem = {
  kind: 'cauldron',
  stats: getCraftingEquipmentStats(
    'pillarCreation',
    'Late',
    {
      pool: 0.55,
      control: 0.25,
      intensity: 0.25,
    },
    'cauldron',
  ),
  buffs: [
    {
      buff: {
        name: 'Methodical Path Cauldron+',
        icon,
        canStack: false,
        stats: undefined,
        tooltip: 'Support actions grant <name>Methodical Enhancement+</name> to the next action.',
        effects: [],
        onSupport: [
          {
            kind: 'createBuff',
            buff: {
              name: 'Methodical Enhancement+',
              icon,
              canStack: true,
              stats: {
                control: {
                  value: 0.55,
                  stat: 'control',
                },
                intensity: {
                  value: 0.55,
                  stat: 'intensity',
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
              stacks: 1,
              displayLocation: 'none',
            },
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
  name: `Methodical Path Cauldron+`,
  description:
    'Where some crafters rush headlong into a fusion, it is those that pause to think that produce the most sublime of results. This cauldron is designed just for them, allowing its user to infuse a moment of clarity into their craft, allowing specific actions to strike with many times the effectiveness they otherwise would.',
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'pillarCreation',
};

export const methodicalPathCauldronS: CauldronItem = {
  kind: 'cauldron',
  stats: getCraftingEquipmentStats(
    'pillarCreation',
    'Late',
    {
      pool: 0.6,
      control: 0.3,
      intensity: 0.3,
    },
    'cauldron',
  ),
  buffs: [
    {
      buff: {
        name: 'Methodical Path Cauldron S',
        icon,
        canStack: false,
        stats: undefined,
        tooltip: 'Support actions grant <name>Methodical Enhancement S</name> to the next action.',
        effects: [],
        onSupport: [
          {
            kind: 'createBuff',
            buff: {
              name: 'Methodical Enhancement S',
              icon,
              canStack: true,
              stats: {
                control: {
                  value: 0.6,
                  stat: 'control',
                  upgradeKey: 'enhanceControl',
                },
                intensity: {
                  value: 0.6,
                  stat: 'intensity',
                  upgradeKey: 'enhanceIntensity',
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
              stacks: 1,
              displayLocation: 'none',
            },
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
  name: `Methodical Path Cauldron S`,
  description:
    'Where some crafters rush headlong into a fusion, it is those that pause to think that produce the most sublime of results. This cauldron is designed just for them, allowing its user to infuse a moment of clarity into their craft, allowing specific actions to strike with many times the effectiveness they otherwise would.',
  icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'pillarCreation',
  upgradeHarmonies: {
    resonance: harmonyStatUpgrade('stats_intensity', 'Qi Intensity'),
    forge: harmonyStatUpgrade('stats_control', 'Qi Control'),
    enhancingEcho: harmonyStatUpgrade('stats_maxpool', 'Max Qi Pool'),
    eccentricDecree: harmonyStatUpgrade('enhanceIntensity', 'Qi Intensity', {
        tooltip:
          'Increase the <name>Qi Intensity</name> each <name>Methodical Enhancement</name> grants by <num>{change}%</num>',
      }),
    inscription: harmonyStatUpgrade('enhanceControl', 'Qi Control', {
        tooltip:
          'Increase the <name>Qi Control</name> each <name>Methodical Enhancement</name> grants by <num>{change}%</num>',
      }),
  },
};

export const methodicalPathCauldronUVI: CauldronItem = {
  kind: 'cauldron',
  stats: getCraftingEquipmentStats(
    'lifeFlourishing',
    'Late',
    {
      pool: 0.6,
      control: 0.3,
      intensity: 0.3,
    },
    'cauldron',
  ),
  buffs: [
    {
      buff: {
        name: 'Methodical Path Cauldron U (VI)',
        icon,
        canStack: false,
        stats: undefined,
        tooltip: 'Support actions grant <name>Methodical Enhancement U</name> to the next action.',
        effects: [],
        onSupport: [
          {
            kind: 'createBuff',
            buff: {
              name: 'Methodical Enhancement U',
              icon,
              canStack: true,
              stats: {
                control: {
                  value: 0.8,
                  stat: 'control',
                  upgradeKey: 'enhanceControl',
                },
                intensity: {
                  value: 0.8,
                  stat: 'intensity',
                  upgradeKey: 'enhanceIntensity',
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
              stacks: 1,
              displayLocation: 'none',
            },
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
  name: `Methodical Path Cauldron U (VI)`,
  description:
    'Where some crafters rush headlong into a fusion, it is those that pause to think that produce the most sublime of results. This cauldron is designed just for them, allowing its user to infuse a moment of clarity into their craft, allowing specific actions to strike with many times the effectiveness they otherwise would.',
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'lifeFlourishing',
  upgradedFrom: methodicalPathCauldronS,
  upgradeHarmonies: methodicalPathCauldronS.upgradeHarmonies,
};

export const methodicalPathCauldrons = [
  methodicalPathCauldron,
  methodicalPathCauldronPlus,
  methodicalPathCauldronS,
  methodicalPathCauldronUVI,
];
