import icon from '../../../assets/item/clothing/fistMastersRegalia.png';
import { ClothingItem } from '../../../types';
import { getClothingDefense } from '../../../util/entityUtils';
import { getClothingCharisma } from '../../../util/getClothingCharisma';
import { harmonyStacksStep, harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';
import { flow } from '../../techniques/fist/flow';
import { rippleForce } from '../../techniques/fist/rippleForce';

export const fistMastersRegalia: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('pillarCreation', 0.9),
  stats: {
    defense: getClothingDefense('pillarCreation', 0.5),
    fistBoost: 10,
    critmultiplier: 20,
  },
  name: "Fist Master's Regalia",
  description:
    'A regalia forged in the likeness of the clothing favoured by Ying Meihua, the progenitor of fist. Promoting both comfort and ease of movement, this piece allows the wearer to easily stalk and observe the beasts that the ancient progenitor studied to unlock the golden arts.',
  buffs: [
    {
      buff: {
        name: "Fist Master's Regalia",
        icon: icon,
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
          {
            kind: 'buffSelf',
            buff: rippleForce,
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

export const fistMastersRegaliaPlus: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('pillarCreation', 1),
  stats: {
    defense: getClothingDefense('pillarCreation', 0.5),
    fistBoost: 20,
    critmultiplier: 40,
  },
  name: "Fist Master's Regalia+",
  description:
    'A regalia forged in the likeness of the clothing favoured by Ying Meihua, the progenitor of fist. Promoting both comfort and ease of movement, this piece allows the wearer to easily stalk and observe the beasts that the ancient progenitor studied to unlock the golden arts.',
  buffs: [
    {
      buff: {
        name: "Fist Master's Regalia+",
        icon: icon,
        canStack: false,
        stats: undefined,
        onRoundStartEffects: [
          {
            kind: 'buffSelf',
            buff: flow,
            amount: {
              value: 5,
              stat: undefined,
            },
          },
          {
            kind: 'buffSelf',
            buff: rippleForce,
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

export const fistMastersRegaliaS: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('pillarCreation', 1.1),
  stats: {
    defense: getClothingDefense('pillarCreation', 0.5),
    fistBoost: 30,
    critmultiplier: 60,
  },
  name: "Fist Master's Regalia S",
  description:
    'A regalia forged in the likeness of the clothing favoured by Ying Meihua, the progenitor of fist. Promoting both comfort and ease of movement, this piece allows the wearer to easily stalk and observe the beasts that the ancient progenitor studied to unlock the golden arts.',
  buffs: [
    {
      buff: {
        name: "Fist Master's Regalia S",
        icon: icon,
        canStack: false,
        stats: undefined,
        onRoundStartEffects: [
          {
            kind: 'buffSelf',
            buff: flow,
            amount: {
              value: 7,
              stat: undefined,
              upgradeKey: 'flowStacks',
            },
          },
          {
            kind: 'buffSelf',
            buff: rippleForce,
            amount: {
              value: 3,
              stat: undefined,
              upgradeKey: 'rippleStacks',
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
    forge: harmonyStacksStep('flowStacks', flow.name, 3),
    alchemical: harmonyStacksStep('rippleStacks', rippleForce.name, 5),
    inscription: harmonyStatUpgrade('stats_defense', 'Armour'),
    resonance: harmonyStatUpgrade('stats_fistBoost', 'Fist Boost'),
  },
};

export const fistMastersRegaliaUVI: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('lifeFlourishing', 1.1),
  stats: {
    defense: getClothingDefense('lifeFlourishing', 0.5),
    fistBoost: 40,
    critmultiplier: 80,
  },
  name: "Fist Master's Regalia U (VI)",
  description:
    'A regalia forged in the likeness of the clothing favoured by Ying Meihua, the progenitor of fist. Promoting both comfort and ease of movement, this piece allows the wearer to easily stalk and observe the beasts that the ancient progenitor studied to unlock the golden arts.',
  buffs: [
    {
      buff: {
        name: "Fist Master's Regalia U (VI)",
        icon: icon,
        canStack: false,
        stats: undefined,
        onRoundStartEffects: [
          {
            kind: 'buffSelf',
            buff: flow,
            amount: {
              value: 9,
              stat: undefined,
              upgradeKey: 'flowStacks',
            },
          },
          {
            kind: 'buffSelf',
            buff: rippleForce,
            amount: {
              value: 4,
              stat: undefined,
              upgradeKey: 'rippleStacks',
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
  upgradedFrom: fistMastersRegaliaS,
  upgradeHarmonies: fistMastersRegaliaS.upgradeHarmonies,
};

export const fistMastersRegalias = [
  fistMastersRegalia,
  fistMastersRegaliaPlus,
  fistMastersRegaliaS,
  fistMastersRegaliaUVI,
];
