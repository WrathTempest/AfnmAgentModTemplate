import { getFlatHealth } from '../../../util/battleLengthToTTK';
import icon from '../../../assets/item/clothing/weaponMastersRegalia.png';
import { ClothingItem } from '../../../types';
import { getClothingDefense } from '../../../util/entityUtils';
import { getClothingCharisma } from '../../../util/getClothingCharisma';
import { metalShard } from '../../techniques/weapon/weapon';
import { harmonyStacksStep, harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';

export const weaponMastersRegalia: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('pillarCreation', 0.9),
  stats: {
    defense: getClothingDefense('pillarCreation', 0.5),
    weaponBoost: 10,
    barrierMitigation: 3,
    maxbarrier: Math.floor(getFlatHealth('pillarCreation', 'Early') * 0.05),
  },
  name: "Weapon Master's Regalia",
  description:
    'A regalia forged in the likeness of the clothing favoured by Te Jinshu, the progenitor of weapon. Covered in small pockets designed to house the control structures of the puppets that define the school, this piece allows for the raising of a shuddering army of metallic constructs to overwhelm even the fiercest of foes.',
  buffs: [
    {
      buff: {
        name: "Weapon Master's Regalia",
        icon: icon,
        canStack: false,
        stats: undefined,
        onRoundStartEffects: [
          {
            kind: 'buffSelf',
            buff: metalShard,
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

export const weaponMastersRegaliaPlus: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('pillarCreation', 1),
  stats: {
    defense: getClothingDefense('pillarCreation', 0.5),
    weaponBoost: 20,
    barrierMitigation: 6,
    maxbarrier: Math.floor(getFlatHealth('pillarCreation', 'Early') * 0.1),
  },
  name: "Weapon Master's Regalia+",
  description:
    'A regalia forged in the likeness of the clothing favoured by Te Jinshu, the progenitor of weapon. Covered in small pockets designed to house the control structures of the puppets that define the school, this piece allows for the raising of a shuddering army of metallic constructs to overwhelm even the fiercest of foes.',
  buffs: [
    {
      buff: {
        name: "Weapon Master's Regalia+",
        icon: icon,
        canStack: false,
        stats: undefined,
        onRoundStartEffects: [
          {
            kind: 'buffSelf',
            buff: metalShard,
            amount: {
              value: 8,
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

export const weaponMastersRegaliaS: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('pillarCreation', 1.1),
  stats: {
    defense: getClothingDefense('pillarCreation', 0.5),
    weaponBoost: 30,
    barrierMitigation: 9,
    maxbarrier: Math.floor(getFlatHealth('pillarCreation', 'Early') * 0.15),
  },
  name: "Weapon Master's Regalia S",
  description:
    'A regalia forged in the likeness of the clothing favoured by Te Jinshu, the progenitor of weapon. Covered in small pockets designed to house the control structures of the puppets that define the school, this piece allows for the raising of a shuddering army of metallic constructs to overwhelm even the fiercest of foes.',
  buffs: [
    {
      buff: {
        name: "Weapon Master's Regalia S",
        icon: icon,
        canStack: false,
        stats: undefined,
        onRoundStartEffects: [
          {
            kind: 'buffSelf',
            buff: metalShard,
            amount: {
              value: 12,
              stat: undefined,
              upgradeKey: 'shardStacks',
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
    inscription: harmonyStacksStep('shardStacks', metalShard.name, 3),
    resonance: harmonyStatUpgrade('stats_weaponBoost', 'Weapon Boost'),
    forge: harmonyStatUpgrade('stats_defense', 'Armour'),
    alchemical: harmonyStatUpgrade('stats_barrierMitigation', 'Barrier Effectiveness'),
    eccentricDecree: harmonyStatUpgrade('stats_maxbarrier', 'Max Barrier'),
  },
};

export const weaponMastersRegaliaUVI: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('lifeFlourishing', 1.1),
  stats: {
    defense: getClothingDefense('lifeFlourishing', 0.5),
    weaponBoost: 40,
    barrierMitigation: 12,
    maxbarrier: Math.floor(getFlatHealth('lifeFlourishing', 'Early') * 0.15),
  },
  name: "Weapon Master's Regalia U (VI)",
  description:
    'A regalia forged in the likeness of the clothing favoured by Te Jinshu, the progenitor of weapon. Covered in small pockets designed to house the control structures of the puppets that define the school, this piece allows for the raising of a shuddering army of metallic constructs to overwhelm even the fiercest of foes.',
  buffs: [
    {
      buff: {
        name: "Weapon Master's Regalia U (VI)",
        icon: icon,
        canStack: false,
        stats: undefined,
        onRoundStartEffects: [
          {
            kind: 'buffSelf',
            buff: metalShard,
            amount: {
              value: 16,
              stat: undefined,
              upgradeKey: 'shardStacks',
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
  upgradedFrom: weaponMastersRegaliaS,
  upgradeHarmonies: weaponMastersRegaliaS.upgradeHarmonies,
};

export const weaponMastersRegalias = [
  weaponMastersRegalia,
  weaponMastersRegaliaPlus,
  weaponMastersRegaliaS,
  weaponMastersRegaliaUVI,
];
