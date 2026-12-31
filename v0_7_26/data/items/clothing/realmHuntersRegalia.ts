import { getFlatHealth } from '../../../util/battleLengthToTTK';
import { ClothingItem } from '../../../types';
import { harmonyStacksStep, harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';
import { getClothingDefense } from '../../../util/entityUtils';
import { getClothingCharisma } from '../../../util/getClothingCharisma';
import { qiVial } from '../../techniques/none/immortalFang/qiVial';

import icon from '../../../assets/item/clothing/realmHuntersRegalia.png';

export const realmHuntersRegaliaIII: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('qiCondensation', 0.6),
  stats: {
    maxhp: Math.floor(getFlatHealth('qiCondensation', 'Late') * 0.1),
    defense: getClothingDefense('qiCondensation', 1.5),
    barrierMitigation: 5,
  },
  name: "Realm Hunter's Regalia (III)",
  description:
    'Integrated with a Realmbreaker core and the condensed qi of the vials that power the Immortal Fang techniques, this set of armour is a potent tool for those who hunt the beasts that seek to break through the realms. The society treats combating these threats are a sacred duty, for ascension should remain the domain of man.',
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'qiCondensation',
  buffs: [
    {
      buff: qiVial,
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

export const realmHuntersRegaliaPlusIII: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('qiCondensation', 0.9),
  stats: {
    maxhp: Math.floor(getFlatHealth('qiCondensation', 'Late') * 0.2),
    defense: getClothingDefense('qiCondensation', 2),
    barrierMitigation: 10,
  },
  name: "Realm Hunter's Regalia+ (III)",
  description:
    'Integrated with a Realmbreaker core and the condensed qi of the vials that power the Immortal Fang techniques, this set of armour is a potent tool for those who hunt the beasts that seek to break through the realms. The society treats combating these threats are a sacred duty, for ascension should remain the domain of man.',
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'qiCondensation',
  buffs: [
    {
      buff: qiVial,
      buffStacks: {
        value: 3,
        stat: undefined,
      },
    },
  ],
};

export const realmHuntersRegaliaIV: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('coreFormation', 0.6),
  stats: {
    maxhp: Math.floor(getFlatHealth('coreFormation', 'Late') * 0.1),
    defense: getClothingDefense('coreFormation', 1.5),
    barrierMitigation: 5,
  },
  name: "Realm Hunter's Regalia (IV)",
  description:
    'Integrated with a Realmbreaker core and the condensed qi of the vials that power the Immortal Fang techniques, this set of armour is a potent tool for those who hunt the beasts that seek to break through the realms. The society treats combating these threats are a sacred duty, for ascension should remain the domain of man.',
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'coreFormation',
  buffs: [
    {
      buff: qiVial,
      buffStacks: {
        value: 2,
        stat: undefined,
      },
    },
  ],
};

export const realmHuntersRegaliaPlusIV: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('coreFormation', 0.9),
  stats: {
    maxhp: Math.floor(getFlatHealth('coreFormation', 'Late') * 0.2),
    defense: getClothingDefense('coreFormation', 2),
    barrierMitigation: 10,
  },
  name: "Realm Hunter's Regalia+ (IV)",
  description:
    'Integrated with a Realmbreaker core and the condensed qi of the vials that power the Immortal Fang techniques, this set of armour is a potent tool for those who hunt the beasts that seek to break through the realms. The society treats combating these threats are a sacred duty, for ascension should remain the domain of man.',
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'coreFormation',
  buffs: [
    {
      buff: qiVial,
      buffStacks: {
        value: 4,
        stat: undefined,
      },
    },
  ],
};

export const realmHuntersRegaliaSIV: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('coreFormation', 1),
  stats: {
    maxhp: Math.floor(getFlatHealth('coreFormation', 'Late') * 0.3),
    defense: getClothingDefense('coreFormation', 2.2),
    barrierMitigation: 13,
  },
  name: "Realm Hunter's Regalia S (IV)",
  description:
    'Integrated with a Realmbreaker core and the condensed qi of the vials that power the Immortal Fang techniques, this set of armour is a potent tool for those who hunt the beasts that seek to break through the realms. The society treats combating these threats are a sacred duty, for ascension should remain the domain of man.',
  icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'coreFormation',
  buffs: [
    {
      buff: qiVial,
      buffStacks: {
        value: 6,
        stat: undefined,
        upgradeKey: 'stacks',
      },
    },
  ],
  upgradeHarmonies: {
    inscription: harmonyStacksStep('stacks', 'Qi Vial', 3),
    forge: harmonyStatUpgrade('stats_defense', 'Armour', { threshold: 5, percent: 20 }),
    alchemical: harmonyStatUpgrade('stats_barrierMitigation', 'Barrier Effectiveness'),
    resonance: harmonyStatUpgrade('stats_maxhp', 'Max Health', { threshold: 5, percent: 20 }),
  },
};

export const realmHuntersRegaliaUV: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('pillarCreation', 1),
  stats: {
    maxhp: Math.floor(getFlatHealth('pillarCreation', 'Late') * 0.3),
    defense: getClothingDefense('pillarCreation', 2.2),
    barrierMitigation: 13,
  },
  name: "Realm Hunter's Regalia U (V)",
  description:
    'Integrated with a Realmbreaker core and the condensed qi of the vials that power the Immortal Fang techniques, this set of armour is a potent tool for those who hunt the beasts that seek to break through the realms. The society treats combating these threats are a sacred duty, for ascension should remain the domain of man.',
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'pillarCreation',
  upgradedFrom: realmHuntersRegaliaSIV,
  upgradeHarmonies: realmHuntersRegaliaSIV.upgradeHarmonies,
  buffs: [
    {
      buff: qiVial,
      buffStacks: {
        value: 8,
        stat: undefined,
        upgradeKey: 'stacks',
      },
    },
  ],
};

export const realmHuntersRegaliaV: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('pillarCreation', 0.6),
  stats: {
    maxhp: Math.floor(getFlatHealth('pillarCreation', 'Late') * 0.1),
    defense: getClothingDefense('pillarCreation', 1.5),
    barrierMitigation: 5,
  },
  name: "Realm Hunter's Regalia (V)",
  description:
    'Integrated with a Realmbreaker core and the condensed qi of the vials that power the Immortal Fang techniques, this set of armour is a potent tool for those who hunt the beasts that seek to break through the realms. The society treats combating these threats are a sacred duty, for ascension should remain the domain of man.',
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'pillarCreation',
  buffs: [
    {
      buff: qiVial,
      buffStacks: {
        value: 3,
        stat: undefined,
      },
    },
  ],
};

export const realmHuntersRegaliaPlusV: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('pillarCreation', 0.9),
  stats: {
    maxhp: Math.floor(getFlatHealth('pillarCreation', 'Late') * 0.2),
    defense: getClothingDefense('pillarCreation', 2),
    barrierMitigation: 10,
  },
  name: "Realm Hunter's Regalia+ (V)",
  description:
    'Integrated with a Realmbreaker core and the condensed qi of the vials that power the Immortal Fang techniques, this set of armour is a potent tool for those who hunt the beasts that seek to break through the realms. The society treats combating these threats are a sacred duty, for ascension should remain the domain of man.',
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'pillarCreation',
  buffs: [
    {
      buff: qiVial,
      buffStacks: {
        value: 6,
        stat: undefined,
      },
    },
  ],
};

export const realmHuntersRegaliaSV: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('pillarCreation', 1),
  stats: {
    maxhp: Math.floor(getFlatHealth('pillarCreation', 'Late') * 0.3),
    defense: getClothingDefense('pillarCreation', 2.2),
    barrierMitigation: 15,
  },
  name: "Realm Hunter's Regalia S (V)",
  description:
    'Integrated with a Realmbreaker core and the condensed qi of the vials that power the Immortal Fang techniques, this set of armour is a potent tool for those who hunt the beasts that seek to break through the realms. The society treats combating these threats are a sacred duty, for ascension should remain the domain of man.',
  icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'pillarCreation',
  buffs: [
    {
      buff: qiVial,
      buffStacks: {
        value: 8,
        stat: undefined,
        upgradeKey: 'stacks',
      },
    },
  ],
  upgradeHarmonies: {
    inscription: harmonyStacksStep('stacks', 'Qi Vial', 3),
    forge: harmonyStatUpgrade('stats_defense', 'Armour', { threshold: 5, percent: 20 }),
    alchemical: harmonyStatUpgrade('stats_barrierMitigation', 'Barrier Effectiveness'),
    resonance: harmonyStatUpgrade('stats_maxhp', 'Max Health', { threshold: 5, percent: 20 }),
  },
};

export const realmHuntersRegaliaUVI: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('lifeFlourishing', 1),
  stats: {
    maxhp: Math.floor(getFlatHealth('lifeFlourishing', 'Late') * 0.3),
    defense: getClothingDefense('lifeFlourishing', 2.2),
    barrierMitigation: 20,
  },
  name: "Realm Hunter's Regalia U (VI)",
  description:
    'Integrated with a Realmbreaker core and the condensed qi of the vials that power the Immortal Fang techniques, this set of armour is a potent tool for those who hunt the beasts that seek to break through the realms. The society treats combating these threats are a sacred duty, for ascension should remain the domain of man.',
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'lifeFlourishing',
  upgradedFrom: realmHuntersRegaliaSV,
  upgradeHarmonies: realmHuntersRegaliaSV.upgradeHarmonies,
  buffs: [
    {
      buff: qiVial,
      buffStacks: {
        value: 10,
        stat: undefined,
        upgradeKey: 'stacks',
      },
    },
  ],
};

export const realmHuntersRegalias = [
  realmHuntersRegaliaIII,
  realmHuntersRegaliaPlusIII,
  realmHuntersRegaliaIV,
  realmHuntersRegaliaPlusIV,
  realmHuntersRegaliaSIV,
  realmHuntersRegaliaUV,
  realmHuntersRegaliaV,
  realmHuntersRegaliaPlusV,
  realmHuntersRegaliaSV,
  realmHuntersRegaliaUVI,
];
