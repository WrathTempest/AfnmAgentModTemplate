import { getFlatHealth } from '../../../util/battleLengthToTTK';
import { harmonyStacksStep, harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';
import { ClothingItem } from '../../../types/item';

import { getClothingDefense } from '../../../util/entityUtils';
import { getClothingCharisma } from '../../../util/getClothingCharisma';
import { ironBlossom, razorBlossom } from '../../techniques/blossom/blossom';
import { sunlight, moonlight } from '../../techniques/celestial/celestial';
import {
  eclipsebloomMantle,
  eclipsebloomMantlePlus,
  eclipsebloomMantleS,
} from './eclipsebloomMantle';

import icon from '../../../assets/item/clothing/eclipsePetalMantle.png';

export const eclipsePetalMantle: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('coreFormation', 1.2),
  stats: {
    defense: getClothingDefense('coreFormation', 0.5),
    maxbarrier: Math.floor(getFlatHealth('coreFormation', 'Early') * 0.2),
    celestialBoost: 10,
    blossomBoost: 10,
  },
  buffs: [
    {
      buff: {
        name: 'Eclipse Petal Mantle',
        icon,
        canStack: false,
        stats: undefined,
        tooltip: `After each technique if there is <name>Sunlight</name> then gain <num>1</num> stack of <name>${razorBlossom.name}</name>, if there is <name>Moonlight</name> then gain <num>1</num> stack of <name>${ironBlossom.name}</name>.`,
        afterTechniqueEffects: [
          {
            kind: 'buffSelf',
            condition: {
              kind: 'condition',
              condition: `${sunlight.name} > 0`,
            },
            buff: razorBlossom,
            amount: {
              value: 1,
              stat: undefined,
            },
          },
          {
            kind: 'buffSelf',
            condition: {
              kind: 'condition',
              condition: `${moonlight.name} > 0`,
            },
            buff: ironBlossom,
            amount: {
              value: 1,
              stat: undefined,
            },
          },
        ],
        stacks: 0,
      },
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  name: 'Eclipse Petal Mantle',
  description:
    'This mantle, woven from remains of an Eclipse Lord and infused with qi-cultivated plants, blooms under the light of the heavens. The light and dark flowers produced from this blooming swirl around the wearer, giving them a god-like presence.',
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'coreFormation',
};

export const eclipsePetalMantlePlus: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('coreFormation', 1.4),
  stats: {
    defense: getClothingDefense('coreFormation', 0.5),
    maxbarrier: Math.floor(getFlatHealth('coreFormation', 'Early') * 0.3),
    celestialBoost: 15,
    blossomBoost: 15,
  },
  buffs: [
    {
      buff: {
        name: 'Eclipse Petal Mantle+',
        icon,
        canStack: false,
        stats: undefined,
        tooltip: `After each technique if there is <name>Sunlight</name> then gain <num>1</num> stack of <name>${razorBlossom.name}</name>, if there is <name>Moonlight</name> then gain <num>1</num> stack of <name>${ironBlossom.name}</name>.`,
        afterTechniqueEffects: [
          {
            kind: 'buffSelf',
            condition: {
              kind: 'condition',
              condition: `${sunlight.name} > 0`,
            },
            buff: razorBlossom,
            amount: {
              value: 1,
              stat: undefined,
            },
          },
          {
            kind: 'buffSelf',
            condition: {
              kind: 'condition',
              condition: `${moonlight.name} > 0`,
            },
            buff: ironBlossom,
            amount: {
              value: 1,
              stat: undefined,
            },
          },
        ],
        stacks: 0,
      },
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  name: 'Eclipse Petal Mantle+',
  description:
    'This mantle, woven from remains of an Eclipse Lord and infused with qi-cultivated plants, blooms under the light of the heavens. The light and dark flowers produced from this blooming swirl around the wearer, giving them a god-like presence.',
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'coreFormation',
};

export const eclipsePetalMantleS: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('coreFormation', 1.6),
  stats: {
    defense: getClothingDefense('coreFormation', 0.5),
    maxbarrier: Math.floor(getFlatHealth('coreFormation', 'Early') * 0.4),
    celestialBoost: 20,
    blossomBoost: 20,
  },
  buffs: [
    {
      buff: {
        name: 'Eclipse Petal Mantle S',
        icon,
        canStack: false,
        stats: undefined,
        tooltip: `After each technique if there is <name>Sunlight</name> then gain {[0].amount} of <name>${razorBlossom.name}</name>, if there is <name>Moonlight</name> then gain {[1].amount} of <name>${ironBlossom.name}</name>.`,
        afterTechniqueEffects: [
          {
            kind: 'buffSelf',
            condition: {
              kind: 'condition',
              condition: `${sunlight.name} > 0`,
            },
            buff: razorBlossom,
            amount: {
              value: 1,
              stat: undefined,
              upgradeKey: 'razorStacks',
            },
          },
          {
            kind: 'buffSelf',
            condition: {
              kind: 'condition',
              condition: `${moonlight.name} > 0`,
            },
            buff: ironBlossom,
            amount: {
              value: 1,
              stat: undefined,
              upgradeKey: 'ironStacks',
            },
          },
        ],
        stacks: 0,
      },
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  name: 'Eclipse Petal Mantle S',
  description:
    'This mantle, woven from remains of an Eclipse Lord and infused with qi-cultivated plants, blooms under the light of the heavens. The light and dark flowers produced from this blooming swirl around the wearer, giving them a god-like presence.',
  icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'coreFormation',
  upgradeHarmonies: {
    forge: harmonyStacksStep('ironStacks', ironBlossom.name, 13),
    resonance: harmonyStatUpgrade('stats_blossomBoost', 'Blossom Boost'),
    alchemical: harmonyStatUpgrade('stats_celestialBoost', 'Celestial Boost'),
    inscription: harmonyStacksStep('razorStacks', razorBlossom.name, 13),
    eccentricDecree: harmonyStatUpgrade('stats_maxbarrier', 'Max Barrier'),
    enhancingEcho: harmonyStatUpgrade('stats_charisma', 'Charisma'),
  },
};

export const eclipsePetalMantleUV: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('pillarCreation', 1.6),
  stats: {
    defense: getClothingDefense('pillarCreation', 0.5),
    maxbarrier: Math.floor(getFlatHealth('pillarCreation', 'Early') * 0.4),
    celestialBoost: 25,
    blossomBoost: 25,
  },
  buffs: [
    {
      buff: {
        name: 'Eclipse Petal Mantle U (V)',
        icon,
        canStack: false,
        stats: undefined,
        tooltip: `After each technique if there is <name>Sunlight</name> then gain {[0].amount} of <name>${razorBlossom.name}</name>, if there is <name>Moonlight</name> then gain {[1].amount} of <name>${ironBlossom.name}</name>.`,
        afterTechniqueEffects: [
          {
            kind: 'buffSelf',
            condition: {
              kind: 'condition',
              condition: `${sunlight.name} > 0`,
            },
            buff: razorBlossom,
            amount: {
              value: 1,
              stat: undefined,
              upgradeKey: 'razorStacks',
            },
          },
          {
            kind: 'buffSelf',
            condition: {
              kind: 'condition',
              condition: `${moonlight.name} > 0`,
            },
            buff: ironBlossom,
            amount: {
              value: 1,
              stat: undefined,
              upgradeKey: 'ironStacks',
            },
          },
        ],
        stacks: 0,
      },
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  name: 'Eclipse Petal Mantle U (V)',
  description:
    'This mantle, woven from remains of an Eclipse Lord and infused with qi-cultivated plants, blooms under the light of the heavens. The light and dark flowers produced from this blooming swirl around the wearer, giving them a god-like presence.',
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'pillarCreation',
  upgradedFrom: eclipsePetalMantleS,
  upgradeHarmonies: eclipsePetalMantleS.upgradeHarmonies,
};

export const eclipsePetalMantles = [
  eclipsePetalMantle,
  eclipsePetalMantlePlus,
  eclipsePetalMantleS,
  eclipsePetalMantleUV,
  eclipsebloomMantle,
  eclipsebloomMantlePlus,
  eclipsebloomMantleS,
];
