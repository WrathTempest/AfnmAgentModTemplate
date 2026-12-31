import icon from '../../../assets/item/clothing/cloudMastersRegalia.png';
import { ClothingItem } from '../../../types';
import { getClothingDefense } from '../../../util/entityUtils';
import { getClothingCharisma } from '../../../util/getClothingCharisma';
import { clouds } from '../../techniques/cloud/cloud';
import { harmonyStacksStep, harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';

export const cloudMastersRegalia: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('pillarCreation', 0.9),
  stats: {
    defense: getClothingDefense('pillarCreation', 0.5),
    cloudBoost: 10,
    critchance: 4,
  },
  name: "Cloud Master's Regalia",
  description:
    'A regalia forged in the likeness of the clothing favoured by Diao Gian, the progenitor of cloud. Crackling with the power of the storm, this regalia fills the wearer with an uncontrollable urge to explore the world and all its wonders, just like its namesake once did.',
  buffs: [
    {
      buff: {
        name: "Cloud Master's Regalia",
        icon: icon,
        canStack: false,
        stats: undefined,
        onRoundStartEffects: [
          {
            kind: 'buffSelf',
            buff: clouds,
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
  icon: icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'pillarCreation',
};

export const cloudMastersRegaliaPlus: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('pillarCreation', 1),
  stats: {
    defense: getClothingDefense('pillarCreation', 0.5),
    cloudBoost: 20,
    critchance: 7,
  },
  name: "Cloud Master's Regalia+",
  description:
    'A regalia forged in the likeness of the clothing favoured by Diao Gian, the progenitor of cloud. Crackling with the power of the storm, this regalia fills the wearer with an uncontrollable urge to explore the world and all its wonders, just like its namesake once did.',
  buffs: [
    {
      buff: {
        name: "Cloud Master's Regalia+",
        icon: icon,
        canStack: false,
        stats: undefined,
        onRoundStartEffects: [
          {
            kind: 'buffSelf',
            buff: clouds,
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
  rarity: 'resplendent',
  realm: 'pillarCreation',
};

export const cloudMastersRegaliaS: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('pillarCreation', 1.1),
  stats: {
    defense: getClothingDefense('pillarCreation', 0.5),
    cloudBoost: 30,
    critchance: 9,
  },
  name: "Cloud Master's Regalia S",
  description:
    'A regalia forged in the likeness of the clothing favoured by Diao Gian, the progenitor of cloud. Crackling with the power of the storm, this regalia fills the wearer with an uncontrollable urge to explore the world and all its wonders, just like its namesake once did.',
  buffs: [
    {
      buff: {
        name: "Cloud Master's Regalia S",
        icon: icon,
        canStack: false,
        stats: undefined,
        onRoundStartEffects: [
          {
            kind: 'buffSelf',
            buff: clouds,
            amount: {
              value: 5,
              stat: undefined,
              upgradeKey: 'cloudStacks',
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
    resonance: harmonyStacksStep('cloudStacks', clouds.name, 3),
    forge: harmonyStatUpgrade('stats_defense', 'Armour'),
    alchemical: harmonyStatUpgrade('stats_cloudBoost', 'Cloud Boost'),
    inscription: harmonyStatUpgrade('stats_critchance', 'Crit Chance', { percent: 10 }),
  },
};

export const cloudMastersRegaliaUVI: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('lifeFlourishing', 1.1),
  stats: {
    defense: getClothingDefense('lifeFlourishing', 0.5),
    cloudBoost: 40,
    critchance: 12,
  },
  name: "Cloud Master's Regalia U (VI)",
  description:
    'A regalia forged in the likeness of the clothing favoured by Diao Gian, the progenitor of cloud. Crackling with the power of the storm, this regalia fills the wearer with an uncontrollable urge to explore the world and all its wonders, just like its namesake once did.',
  buffs: [
    {
      buff: {
        name: "Cloud Master's Regalia U (VI)",
        icon: icon,
        canStack: false,
        stats: undefined,
        onRoundStartEffects: [
          {
            kind: 'buffSelf',
            buff: clouds,
            amount: {
              value: 7,
              stat: undefined,
              upgradeKey: 'cloudStacks',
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
  upgradedFrom: cloudMastersRegaliaS,
  upgradeHarmonies: cloudMastersRegaliaS.upgradeHarmonies,
};

export const cloudMastersRegalias = [
  cloudMastersRegalia,
  cloudMastersRegaliaPlus,
  cloudMastersRegaliaS,
  cloudMastersRegaliaUVI,
];
