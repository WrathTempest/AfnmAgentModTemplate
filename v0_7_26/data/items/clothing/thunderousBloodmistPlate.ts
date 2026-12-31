import { harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';
import { ClothingItem } from '../../../types/item';
import { getClothingDefense } from '../../../util/entityUtils';
import { getClothingCharisma } from '../../../util/getClothingCharisma';
import { bloodCorruption } from '../../techniques/blood/blood';
import { bloodstormPlate, bloodstormPlatePlus, bloodstormPlateS } from './bloodstormPlate';

import icon from '../../../assets/item/clothing/thunderousBloodmistPlate.png';

export const thunderousBloodmistPlate: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('coreFormation', 0.9),
  stats: {
    defense: getClothingDefense('coreFormation', 1.3),
    cloudBoost: 10,
    bloodBoost: 10,
    critmultiplier: 60,
  },
  buffs: [
    {
      buff: {
        name: 'Thunderous Bloodmist Plate',
        icon,
        canStack: false,
        stats: {
          cloudBoost: {
            value: 5,
            stat: undefined,
            scaling: bloodCorruption.name,
          },
        },
        stacks: 1,
      },
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  name: 'Thunderous Bloodmist Plate',
  description:
    'Forged from the still-crackling heart of a living tempest, this armour fills the wearers very blood with tingling energy, ready to be unleashed in a storm of fury.',
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'coreFormation',
};

export const thunderousBloodmistPlatePlus: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('coreFormation', 1),
  stats: {
    defense: getClothingDefense('coreFormation', 1.4),
    cloudBoost: 15,
    bloodBoost: 15,
    critmultiplier: 60,
  },
  buffs: [
    {
      buff: {
        name: 'Thunderous Bloodmist Plate+',
        icon,
        canStack: false,
        stats: {
          cloudBoost: {
            value: 7,
            stat: undefined,
            scaling: bloodCorruption.name,
          },
        },
        stacks: 1,
      },
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  name: 'Thunderous Bloodmist Plate+',
  description:
    'Forged from the still-crackling heart of a living tempest, this armour fills the wearers very blood with tingling energy, ready to be unleashed in a storm of fury.',
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'coreFormation',
};

export const thunderousBloodmistPlateS: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('coreFormation', 1.1),
  stats: {
    defense: getClothingDefense('coreFormation', 1.6),
    cloudBoost: 20,
    bloodBoost: 20,
    critmultiplier: 60,
  },
  buffs: [
    {
      buff: {
        name: 'Thunderous Bloodmist Plate S',
        icon,
        canStack: false,
        stats: {
          cloudBoost: {
            value: 10,
            stat: undefined,
            scaling: bloodCorruption.name,
            upgradeKey: 'boost',
          },
        },
        stacks: 1,
      },
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  name: 'Thunderous Bloodmist Plate S',
  description:
    'Forged from the still-crackling heart of a living tempest, this armour fills the wearers very blood with tingling energy, ready to be unleashed in a storm of fury.',
  icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'coreFormation',
  upgradeHarmonies: {
    inscription: harmonyStatUpgrade('boost', 'Buff Cloud Boost'),
    forge: harmonyStatUpgrade('stats_cloudBoost', 'Cloud Boost'),
    alchemical: harmonyStatUpgrade('stats_bloodBoost', 'Blood Boost'),
    resonance: harmonyStatUpgrade('stats_critmultiplier', 'Crit Multiplier'),
  },
};

export const thunderousBloodmistPlateUV: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('pillarCreation', 1.1),
  stats: {
    defense: getClothingDefense('pillarCreation', 1.6),
    cloudBoost: 25,
    bloodBoost: 25,
    critmultiplier: 80,
  },
  buffs: [
    {
      buff: {
        name: 'Thunderous Bloodmist Plate U (V)',
        icon,
        canStack: false,
        stats: {
          cloudBoost: {
            value: 12,
            stat: undefined,
            scaling: bloodCorruption.name,
            upgradeKey: 'boost',
          },
        },
        stacks: 1,
      },
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  name: 'Thunderous Bloodmist Plate U (V)',
  description:
    'Forged from the still-crackling heart of a living tempest, this armour fills the wearers very blood with tingling energy, ready to be unleashed in a storm of fury.',
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'pillarCreation',
  upgradedFrom: thunderousBloodmistPlateS,
  upgradeHarmonies: thunderousBloodmistPlateS.upgradeHarmonies,
};

export const thunderousBloodmistPlates = [
  thunderousBloodmistPlate,
  thunderousBloodmistPlatePlus,
  thunderousBloodmistPlateS,
  thunderousBloodmistPlateUV,
  bloodstormPlate,
  bloodstormPlatePlus,
  bloodstormPlateS,
];
