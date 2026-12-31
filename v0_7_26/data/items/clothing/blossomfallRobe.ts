import { getFlatHealth } from '../../../util/battleLengthToTTK';
import { ClothingItem } from '../../../types/item';
import { harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';

import { getClothingDefense } from '../../../util/entityUtils';
import { getClothingCharisma } from '../../../util/getClothingCharisma';
import { razorBlossom } from '../../techniques/blossom/blossom';

import icon from '../../../assets/item/clothing/blossomfallRobe.png';
import { blossomruinRobe, blossomruinRobePlus, blossomruinRobeS } from './blossomruinRobe';

export const blossomfallRobe: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('coreFormation', 1.5),
  stats: {
    defense: getClothingDefense('coreFormation', 0.5),
    maxbarrier: Math.floor(getFlatHealth('coreFormation', 'Early') * 0.1),
    blossomBoost: 10,
  },
  buffs: [
    {
      buff: {
        name: 'Blossomfall Robe',
        icon,
        canStack: false,
        stats: undefined,
        afterTechniqueEffects: [
          {
            kind: 'damage',
            amount: {
              value: 0.1,
              stat: 'power',
              scaling: razorBlossom.name,
            },
          },
        ],
        stacks: 1,
      },
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  name: 'Blossomfall Robe',
  description:
    'Woven from the very petals of the Blooming Apocalypse, this robe replicates and multiplies the razor-sharp petals a blossom cultivator can emit. It is said that a robe such as this was donned by Dong Tiang when he shredded the four Scarlet Tyrants, despite such foes being in a realm beyond his own.',
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'coreFormation',
};

export const blossomfallRobePlus: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('coreFormation', 1.7),
  stats: {
    defense: getClothingDefense('coreFormation', 0.5),
    maxbarrier: Math.floor(getFlatHealth('coreFormation', 'Early') * 0.15),
    blossomBoost: 15,
  },
  buffs: [
    {
      buff: {
        name: 'Blossomfall Robe+',
        icon,
        canStack: false,
        stats: undefined,
        afterTechniqueEffects: [
          {
            kind: 'damage',
            amount: {
              value: 0.15,
              stat: 'power',
              scaling: razorBlossom.name,
            },
          },
        ],
        stacks: 1,
      },
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  name: 'Blossomfall Robe+',
  description:
    'Woven from the very petals of the Blooming Apocalypse, this robe replicates and multiplies the razor-sharp petals a blossom cultivator can emit. It is said that a robe such as this was donned by Dong Tiang when he shredded the four Scarlet Tyrants, despite such foes being in a realm beyond his own.',
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'coreFormation',
};

export const blossomfallRobeS: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('coreFormation', 1.9),
  stats: {
    defense: getClothingDefense('coreFormation', 0.5),
    maxbarrier: Math.floor(getFlatHealth('coreFormation', 'Early') * 0.2),
    blossomBoost: 20,
  },
  buffs: [
    {
      buff: {
        name: 'Blossomfall Robe S',
        icon,
        canStack: false,
        stats: undefined,
        afterTechniqueEffects: [
          {
            kind: 'damage',
            amount: {
              value: 0.2,
              stat: 'power',
              scaling: razorBlossom.name,
              upgradeKey: 'power',
            },
          },
        ],
        stacks: 1,
      },
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  name: 'Blossomfall Robe S',
  description:
    'Woven from the very petals of the Blooming Apocalypse, this robe replicates and multiplies the razor-sharp petals a blossom cultivator can emit. It is said that a robe such as this was donned by Dong Tiang when he shredded the four Scarlet Tyrants, despite such foes being in a realm beyond his own.',
  icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'coreFormation',
  upgradeHarmonies: {
    alchemical: harmonyStatUpgrade('power', 'Damage', {
        threshold: 3,
        percent: 10,
        tooltip: `Increase damage per <name>${razorBlossom.name}</name> by <num>{change}%</num>`,
      }),
    resonance: harmonyStatUpgrade('stats_blossomBoost', 'Blossom Boost'),
    forge: harmonyStatUpgrade('stats_defense', 'Armour'),
    inscription: harmonyStatUpgrade('stats_maxbarrier', 'Max Barrier'),
    enhancingEcho: harmonyStatUpgrade('stats_charisma', 'Charisma'),
  },
};

export const blossomfallRobeUV: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('pillarCreation', 1.9),
  stats: {
    defense: getClothingDefense('pillarCreation', 0.5),
    maxbarrier: Math.floor(getFlatHealth('pillarCreation', 'Early') * 0.2),
    blossomBoost: 20,
  },
  buffs: [
    {
      buff: {
        name: 'Blossomfall Robe U (V)',
        icon,
        canStack: false,
        stats: undefined,
        afterTechniqueEffects: [
          {
            kind: 'damage',
            amount: {
              value: 0.2,
              stat: 'power',
              scaling: razorBlossom.name,
              upgradeKey: 'power',
            },
          },
        ],
        stacks: 1,
      },
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  name: 'Blossomfall Robe U (V)',
  description:
    'Woven from the very petals of the Blooming Apocalypse, this robe replicates and multiplies the razor-sharp petals a blossom cultivator can emit. It is said that a robe such as this was donned by Dong Tiang when he shredded the four Scarlet Tyrants, despite such foes being in a realm beyond his own.',
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'pillarCreation',
  upgradedFrom: blossomfallRobeS,
  upgradeHarmonies: blossomfallRobeS.upgradeHarmonies,
};

export const blossomfallRobes = [
  blossomfallRobe,
  blossomfallRobePlus,
  blossomfallRobeS,
  blossomfallRobeUV,
  blossomruinRobe,
  blossomruinRobePlus,
  blossomruinRobeS,
];
