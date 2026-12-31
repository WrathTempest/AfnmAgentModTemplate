import { getFlatHealth } from '../../../util/battleLengthToTTK';
import { ClothingItem } from '../../../types/item';
import { harmonyStacksStep, harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';

import { getClothingDefense } from '../../../util/entityUtils';
import { getClothingCharisma } from '../../../util/getClothingCharisma';
import { flow } from '../../techniques/fist/flow';
import { goldfangGauntlets, goldfangGauntletsPlus, goldfangGauntletsS } from './goldfangGauntlets';

import icon from '../../../assets/item/clothing/goldenTigerGauntlets.png';

export const goldenTigerGauntlets: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('coreFormation', 1.1),
  stats: {
    defense: getClothingDefense('coreFormation', 0.6),
    maxhp: Math.floor(getFlatHealth('coreFormation', 'Early') * 0.24),
    critchance: 5,
    fistBoost: 25,
  },
  buffs: [
    {
      buff: {
        name: 'Golden Tiger Gauntlets',
        icon,
        canStack: false,
        stats: undefined,
        onRoundStartEffects: [
          {
            kind: 'buffSelf',
            buff: flow,
            amount: {
              value: 2,
              stat: undefined,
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
  name: 'Golden Tiger Gauntlets',
  description:
    'The Goldfist Destroyer is renowned throughout the Northern Wastes as a vicious and unrelenting aggressor. The Aureate Core harvested from its corpse echoes that same ferocious energy, allowing its wearer to attack and attack without the need for rest.',
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'coreFormation',
};

export const goldenTigerGauntletsPlus: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('coreFormation', 1.2),
  stats: {
    defense: getClothingDefense('coreFormation', 0.6),
    maxhp: Math.floor(getFlatHealth('coreFormation', 'Early') * 0.27),
    critchance: 5,
    fistBoost: 30,
  },
  buffs: [
    {
      buff: {
        name: 'Golden Tiger Gauntlets+',
        icon,
        canStack: false,
        stats: undefined,
        onRoundStartEffects: [
          {
            kind: 'buffSelf',
            buff: flow,
            amount: {
              value: 3,
              stat: undefined,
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
  name: 'Golden Tiger Gauntlets+',
  description:
    'The Goldfist Destroyer is renowned throughout the Northern Wastes as a vicious and unrelenting aggressor. The Aureate Core harvested from its corpse echoes that same ferocious energy, allowing its wearer to attack and attack without the need for rest.',
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'coreFormation',
};

export const goldenTigerGauntletsS: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('coreFormation', 1.3),
  stats: {
    defense: getClothingDefense('coreFormation', 0.6),
    maxhp: Math.floor(getFlatHealth('coreFormation', 'Early') * 0.3),
    critchance: 5,
    fistBoost: 35,
  },
  buffs: [
    {
      buff: {
        name: 'Golden Tiger Gauntlets S',
        icon,
        canStack: false,
        stats: undefined,
        onRoundStartEffects: [
          {
            kind: 'buffSelf',
            buff: flow,
            amount: {
              value: 4,
              stat: undefined,
              upgradeKey: 'stacks',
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
  name: 'Golden Tiger Gauntlets S',
  description:
    'The Goldfist Destroyer is renowned throughout the Northern Wastes as a vicious and unrelenting aggressor. The Aureate Core harvested from its corpse echoes that same ferocious energy, allowing its wearer to attack and attack without the need for rest.',
  icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'coreFormation',
  upgradeHarmonies: {
    forge: harmonyStatUpgrade('stats_defense', 'Armour'),
    alchemical: harmonyStatUpgrade('stats_fistBoost', 'Fist Boost'),
    inscription: harmonyStatUpgrade('stats_critchance', 'Crit Chance', { percent: 10 }),
    resonance: harmonyStacksStep('stacks', 'Flow', 8, { step: 2 }),
    eccentricDecree: harmonyStatUpgrade('stats_maxhp', 'Max Health'),
    enhancingEcho: harmonyStatUpgrade('stats_charisma', 'Charisma'),
  },
};

export const goldenTigerGauntletsUV: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('pillarCreation', 1.3),
  stats: {
    defense: getClothingDefense('pillarCreation', 0.6),
    maxhp: Math.floor(getFlatHealth('pillarCreation', 'Early') * 0.3),
    critchance: 5,
    fistBoost: 35,
  },
  buffs: [
    {
      buff: {
        name: 'Golden Tiger Gauntlets U (V)',
        icon,
        canStack: false,
        stats: undefined,
        onRoundStartEffects: [
          {
            kind: 'buffSelf',
            buff: flow,
            amount: {
              value: 6,
              stat: undefined,
              upgradeKey: 'stacks',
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
  name: 'Golden Tiger Gauntlets U (V)',
  description:
    'The Goldfist Destroyer is renowned throughout the Northern Wastes as a vicious and unrelenting aggressor. The Aureate Core harvested from its corpse echoes that same ferocious energy, allowing its wearer to attack and attack without the need for rest.',
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'pillarCreation',
  upgradedFrom: goldenTigerGauntletsS,
  upgradeHarmonies: goldenTigerGauntletsS.upgradeHarmonies,
};

export const goldenTigerGauntletss = [
  goldenTigerGauntlets,
  goldenTigerGauntletsPlus,
  goldenTigerGauntletsS,
  goldenTigerGauntletsUV,
  goldfangGauntlets,
  goldfangGauntletsPlus,
  goldfangGauntletsS,
];
