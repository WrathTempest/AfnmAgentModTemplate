import icon from '../../../assets/item/clothing/celestialMastersRegalia.png';
import { ClothingItem } from '../../../types';
import { getClothingDefense } from '../../../util/entityUtils';
import { getClothingCharisma } from '../../../util/getClothingCharisma';
import { moonlight, sunlight } from '../../techniques/celestial/celestial';
import { harmonyStacksStep, harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';

export const celestialMastersRegalia: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('pillarCreation', 0.9),
  stats: {
    defense: getClothingDefense('pillarCreation', 0.5),
    celestialBoost: 10,
    barrierMitigation: 5,
  },
  name: "Celestial Master's Regalia",
  description:
    'A regalia forged in the likeness of the clothing favoured by Lu Bu Lin, the progenitor of celestial. The dual nature of the heavens are reflected in the design of this piece, the energies woven within flashing out to bolster the powers the progenitor brought back from beyond.',
  buffs: [
    {
      buff: {
        name: "Celestial Master's Regalia",
        icon: icon,
        canStack: false,
        stats: undefined,
        tooltip:
          'At the start of each round if you have <name>Sunlight</name> gain <num>1</num> <name>Sunlight</name>, if you have <name>Moonlight</name> gain <num>1</num> <name>Moonlight</name>.',
        onRoundStartEffects: [
          {
            kind: 'buffSelf',
            buff: sunlight,
            condition: {
              kind: 'buff',
              buff: sunlight,
              mode: 'more',
              count: 1,
            },
            amount: {
              value: 1,
              stat: undefined,
            },
          },
          {
            kind: 'buffSelf',
            buff: moonlight,
            condition: {
              kind: 'buff',
              buff: moonlight,
              mode: 'more',
              count: 1,
            },
            amount: {
              value: 1,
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
  icon: icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'pillarCreation',
};

export const celestialMastersRegaliaPlus: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('pillarCreation', 1),
  stats: {
    defense: getClothingDefense('pillarCreation', 0.5),
    celestialBoost: 20,
    barrierMitigation: 10,
  },
  name: "Celestial Master's Regalia+",
  description:
    'A regalia forged in the likeness of the clothing favoured by Lu Bu Lin, the progenitor of celestial. The dual nature of the heavens are reflected in the design of this piece, the energies woven within flashing out to bolster the powers the progenitor brought back from beyond.',
  buffs: [
    {
      buff: {
        name: "Celestial Master's Regalia+",
        icon: icon,
        canStack: false,
        stats: undefined,
        tooltip:
          'At the start of each round if you have <name>Sunlight</name> gain {buffSelf.amount} of <name>Sunlight</name>, if you have <name>Moonlight</name> gain {buffSelf.amount} of <name>Moonlight</name>.',
        onRoundStartEffects: [
          {
            kind: 'buffSelf',
            buff: sunlight,
            condition: {
              kind: 'buff',
              buff: sunlight,
              mode: 'more',
              count: 1,
            },
            amount: {
              value: 2,
              stat: undefined,
            },
          },
          {
            kind: 'buffSelf',
            buff: moonlight,
            condition: {
              kind: 'buff',
              buff: moonlight,
              mode: 'more',
              count: 1,
            },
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
  icon: icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'pillarCreation',
};

export const celestialMastersRegaliaS: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('pillarCreation', 1.1),
  stats: {
    defense: getClothingDefense('pillarCreation', 0.5),
    celestialBoost: 30,
    barrierMitigation: 15,
  },
  name: "Celestial Master's Regalia S",
  description:
    'A regalia forged in the likeness of the clothing favoured by Lu Bu Lin, the progenitor of celestial. The dual nature of the heavens are reflected in the design of this piece, the energies woven within flashing out to bolster the powers the progenitor brought back from beyond.',
  buffs: [
    {
      buff: {
        name: "Celestial Master's Regalia S",
        icon: icon,
        canStack: false,
        stats: undefined,
        tooltip:
          'At the start of each round if you have <name>Sunlight</name> gain {buffSelf.amount} of <name>Sunlight</name>, if you have <name>Moonlight</name> gain {buffSelf.amount} of <name>Moonlight</name>.',
        onRoundStartEffects: [
          {
            kind: 'buffSelf',
            buff: sunlight,
            condition: {
              kind: 'buff',
              buff: sunlight,
              mode: 'more',
              count: 1,
            },
            amount: {
              value: 3,
              stat: undefined,
              upgradeKey: 'lightStacks',
            },
          },
          {
            kind: 'buffSelf',
            buff: moonlight,
            condition: {
              kind: 'buff',
              buff: moonlight,
              mode: 'more',
              count: 1,
            },
            amount: {
              value: 3,
              stat: undefined,
              upgradeKey: 'lightStacks',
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
  icon: icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'pillarCreation',
  upgradeHarmonies: {
    alchemical: harmonyStacksStep('lightStacks', 'Sunlight', 5, {
        tooltip:
          'Increase <name>Sunlight</name> and <name>Moonlight</name> gained each round by <num>{change}</num>',
      }),
    forge: harmonyStatUpgrade('stats_defense', 'Armour'),
    resonance: harmonyStatUpgrade('stats_celestialBoost', 'Celestial Boost'),
    inscription: harmonyStatUpgrade('stats_barrierMitigation', 'Barrier Effectiveness'),
  },
};

export const celestialMastersRegaliaUVI: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('lifeFlourishing', 1.1),
  stats: {
    defense: getClothingDefense('lifeFlourishing', 0.5),
    celestialBoost: 40,
    barrierMitigation: 20,
  },
  name: "Celestial Master's Regalia U (VI)",
  description:
    'A regalia forged in the likeness of the clothing favoured by Lu Bu Lin, the progenitor of celestial. The dual nature of the heavens are reflected in the design of this piece, the energies woven within flashing out to bolster the powers the progenitor brought back from beyond.',
  buffs: [
    {
      buff: {
        name: "Celestial Master's Regalia U (VI)",
        icon: icon,
        canStack: false,
        stats: undefined,
        tooltip:
          'At the start of each round if you have <name>Sunlight</name> gain {buffSelf.amount} of <name>Sunlight</name>, if you have <name>Moonlight</name> gain {buffSelf.amount} of <name>Moonlight</name>.',
        onRoundStartEffects: [
          {
            kind: 'buffSelf',
            buff: sunlight,
            condition: {
              kind: 'buff',
              buff: sunlight,
              mode: 'more',
              count: 1,
            },
            amount: {
              value: 4,
              stat: undefined,
              upgradeKey: 'lightStacks',
            },
          },
          {
            kind: 'buffSelf',
            buff: moonlight,
            condition: {
              kind: 'buff',
              buff: moonlight,
              mode: 'more',
              count: 1,
            },
            amount: {
              value: 4,
              stat: undefined,
              upgradeKey: 'lightStacks',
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
  icon: icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'lifeFlourishing',
  upgradedFrom: celestialMastersRegaliaS,
  upgradeHarmonies: celestialMastersRegaliaS.upgradeHarmonies,
};

export const celestialMastersRegalias = [
  celestialMastersRegalia,
  celestialMastersRegaliaPlus,
  celestialMastersRegaliaS,
  celestialMastersRegaliaUVI,
];
