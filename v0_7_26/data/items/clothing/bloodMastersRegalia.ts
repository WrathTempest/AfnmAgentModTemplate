import { getFlatHealth } from '../../../util/battleLengthToTTK';
import icon from '../../../assets/item/clothing/bloodMastersRegalia.png';
import { ClothingItem } from '../../../types';
import { getClothingDefense } from '../../../util/entityUtils';
import { getClothingCharisma } from '../../../util/getClothingCharisma';
import { bloodReinforcement } from '../../techniques/blood/blood';
import { harmonyStacksStep, harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';

export const bloodMastersRegalia: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('pillarCreation', 0.9),
  stats: {
    defense: getClothingDefense('pillarCreation', 0.5),
    maxbarrier: Math.floor(getFlatHealth('pillarCreation', 'Early') * 0.1),
    bloodBoost: 10,
  },
  name: "Blood Master's Regalia",
  description:
    'A regalia forged in the likeness of the clothing favoured by Ru Gong, the progenitor of blood. Echoing the brutal nature of the man himself, this regalia allows the wearer to unleash a torrent of corruption and death upon themselves and their enemies.',
  buffs: [
    {
      buff: {
        name: "Blood Master's Regalia",
        icon: icon,
        canStack: false,
        stats: undefined,
        onRoundStartEffects: [
          {
            kind: 'buffSelf',
            buff: bloodReinforcement,
            amount: {
              value: 4,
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

export const bloodMastersRegaliaPlus: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('pillarCreation', 1),
  stats: {
    defense: getClothingDefense('pillarCreation', 0.6),
    maxbarrier: Math.floor(getFlatHealth('pillarCreation', 'Early') * 0.2),
    bloodBoost: 20,
  },
  name: "Blood Master's Regalia+",
  description:
    'A regalia forged in the likeness of the clothing favoured by Ru Gong, the progenitor of blood. Echoing the brutal nature of the man himself, this regalia allows the wearer to unleash a torrent of corruption and death upon themselves and their enemies.',
  buffs: [
    {
      buff: {
        name: "Blood Master's Regalia+",
        icon: icon,
        canStack: false,
        stats: undefined,
        onRoundStartEffects: [
          {
            kind: 'buffSelf',
            buff: bloodReinforcement,
            amount: {
              value: 7,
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

export const bloodMastersRegaliaS: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('pillarCreation', 1.1),
  stats: {
    defense: getClothingDefense('pillarCreation', 0.7),
    maxbarrier: Math.floor(getFlatHealth('pillarCreation', 'Early') * 0.3),
    bloodBoost: 30,
  },
  name: "Blood Master's Regalia S",
  description:
    'A regalia forged in the likeness of the clothing favoured by Ru Gong, the progenitor of blood. Echoing the brutal nature of the man himself, this regalia allows the wearer to unleash a torrent of corruption and death upon themselves and their enemies.',
  buffs: [
    {
      buff: {
        name: "Blood Master's Regalia S",
        icon: icon,
        canStack: false,
        stats: undefined,
        onRoundStartEffects: [
          {
            kind: 'buffSelf',
            buff: bloodReinforcement,
            amount: {
              value: 10,
              stat: undefined,
              upgradeKey: 'reinforceStacks',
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
    forge: harmonyStacksStep('reinforceStacks', bloodReinforcement.name, 3),
    alchemical: harmonyStatUpgrade('stats_bloodBoost', 'Blood Boost'),
    resonance: harmonyStatUpgrade('stats_defense', 'Armour'),
    eccentricDecree: harmonyStatUpgrade('stats_maxbarrier', 'Max Barrier'),
  },
};

export const bloodMastersRegaliaUVI: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('lifeFlourishing', 1.1),
  stats: {
    defense: getClothingDefense('lifeFlourishing', 0.7),
    maxbarrier: Math.floor(getFlatHealth('lifeFlourishing', 'Early') * 0.3),
    bloodBoost: 40,
  },
  name: "Blood Master's Regalia U (VI)",
  description:
    'A regalia forged in the likeness of the clothing favoured by Ru Gong, the progenitor of blood. Echoing the brutal nature of the man himself, this regalia allows the wearer to unleash a torrent of corruption and death upon themselves and their enemies.',
  buffs: [
    {
      buff: {
        name: "Blood Master's Regalia U (VI)",
        icon: icon,
        canStack: false,
        stats: undefined,
        onRoundStartEffects: [
          {
            kind: 'buffSelf',
            buff: bloodReinforcement,
            amount: {
              value: 13,
              stat: undefined,
              upgradeKey: 'reinforceStacks',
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
  upgradedFrom: bloodMastersRegaliaS,
  upgradeHarmonies: bloodMastersRegaliaS.upgradeHarmonies,
};

export const bloodMastersRegalias = [
  bloodMastersRegalia,
  bloodMastersRegaliaPlus,
  bloodMastersRegaliaS,
  bloodMastersRegaliaUVI,
];
