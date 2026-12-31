import icon from '../../../assets/item/clothing/blossomMastersRegalia.png';
import { ClothingItem } from '../../../types';
import { getClothingDefense } from '../../../util/entityUtils';
import { getClothingCharisma } from '../../../util/getClothingCharisma';
import { harmonyStacksStep, harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';
import { fatalFlora } from '../../techniques/blossom/blossom';

export const blossomMastersRegalia: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('pillarCreation', 0.9),
  stats: {
    defense: getClothingDefense('pillarCreation', 0.5),
    blossomBoost: 10,
    barrierMitigation: 3,
    overheal: 5,
  },
  name: "Blossom Master's Regalia",
  description:
    'A regalia forged in the likeness of the clothing favoured by Dong Tiang, the progenitor of Blossom. Through it the viciousness of unrestrained growth can be felt, an overwhelming and unstoppable force of creeping death that broke the hold the blood cults had on the world.',
  buffs: [
    {
      buff: {
        name: "Blossom Master's Regalia",
        icon: icon,
        canStack: false,
        stats: undefined,
        onRoundStartEffects: [
          {
            kind: 'buffSelf',
            buff: fatalFlora,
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

export const blossomMastersRegaliaPlus: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('pillarCreation', 1),
  stats: {
    defense: getClothingDefense('pillarCreation', 0.5),
    blossomBoost: 20,
    barrierMitigation: 6,
    overheal: 10,
  },
  name: "Blossom Master's Regalia+",
  description:
    'A regalia forged in the likeness of the clothing favoured by Dong Tiang, the progenitor of Blossom. Through it the viciousness of unrestrained growth can be felt, an overwhelming and unstoppable force of creeping death that broke the hold the blood cults had on the world.',
  buffs: [
    {
      buff: {
        name: "Blossom Master's Regalia",
        icon: icon,
        canStack: false,
        stats: undefined,
        onRoundStartEffects: [
          {
            kind: 'buffSelf',
            buff: fatalFlora,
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
  rarity: 'resplendent',
  realm: 'pillarCreation',
};

export const blossomMastersRegaliaS: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('pillarCreation', 1.1),
  stats: {
    defense: getClothingDefense('pillarCreation', 0.5),
    blossomBoost: 30,
    barrierMitigation: 9,
    overheal: 15,
  },
  name: "Blossom Master's Regalia S",
  description:
    'A regalia forged in the likeness of the clothing favoured by Dong Tiang, the progenitor of Blossom. Through it the viciousness of unrestrained growth can be felt, an overwhelming and unstoppable force of creeping death that broke the hold the blood cults had on the world.',
  buffs: [
    {
      buff: {
        name: "Blossom Master's Regalia",
        icon: icon,
        canStack: false,
        stats: undefined,
        onRoundStartEffects: [
          {
            kind: 'buffSelf',
            buff: fatalFlora,
            amount: {
              value: 1,
              stat: undefined,
              upgradeKey: 'floraStacks',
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
    forge: harmonyStacksStep('floraStacks', fatalFlora.name, 13),
    resonance: harmonyStatUpgrade('stats_defense', 'Armour'),
    alchemical: harmonyStatUpgrade('stats_blossomBoost', 'Blossom Boost'),
    inscription: harmonyStatUpgrade('stats_barrierMitigation', 'Barrier Effectiveness'),
  },
};

export const blossomMastersRegaliaUVI: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('lifeFlourishing', 1.1),
  stats: {
    defense: getClothingDefense('lifeFlourishing', 0.5),
    blossomBoost: 40,
    barrierMitigation: 12,
    overheal: 15,
  },
  name: "Blossom Master's Regalia U (VI)",
  description:
    'A regalia forged in the likeness of the clothing favoured by Dong Tiang, the progenitor of Blossom. Through it the viciousness of unrestrained growth can be felt, an overwhelming and unstoppable force of creeping death that broke the hold the blood cults had on the world.',
  buffs: [
    {
      buff: {
        name: "Blossom Master's Regalia",
        icon: icon,
        canStack: false,
        stats: undefined,
        onRoundStartEffects: [
          {
            kind: 'buffSelf',
            buff: fatalFlora,
            amount: {
              value: 1,
              stat: undefined,
              upgradeKey: 'floraStacks',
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
  upgradedFrom: blossomMastersRegaliaS,
  upgradeHarmonies: blossomMastersRegaliaS.upgradeHarmonies,
};

export const blossomMastersRegalias = [
  blossomMastersRegalia,
  blossomMastersRegaliaPlus,
  blossomMastersRegaliaS,
  blossomMastersRegaliaUVI,
];
