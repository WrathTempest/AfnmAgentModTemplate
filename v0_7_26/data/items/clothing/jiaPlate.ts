import { ClothingItem } from '../../../types/item';

import jiaPlateIcon from '../../../assets/item/clothing/jiaPlate.png';
import jiaPlatePlusIcon from '../../../assets/item/clothing/jiaPlatePlus.png';
import { getClothingDefense } from '../../../util/entityUtils';
import { getClothingCharisma } from '../../../util/getClothingCharisma';
import { harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';

const jiaPlateUpgradeHarmonies: ClothingItem['upgradeHarmonies'] = {
  forge: harmonyStatUpgrade('stats_defense', 'Armour'),
  resonance: harmonyStatUpgrade('stats_charisma', 'Charisma'),
};

export const jiaPlateI: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('bodyForging', 0.7),
  stats: {
    defense: getClothingDefense('bodyForging', 1.5),
    barrierMitigation: 6,
  },
  name: 'Jia Plate',
  description:
    'Armour refined from the remains of a number of spirit beasts. Lightweight, but tough enough to withstand even the harshest of blows.',
  icon: jiaPlateIcon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'bodyForging',
};

export const jiaPlatePlusI: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('bodyForging', 0.8),
  stats: {
    defense: getClothingDefense('bodyForging', 2),
    barrierMitigation: 13,
  },
  name: 'Jia Plate+',
  description:
    'Perfect armour refined from the remains of a number of spirit beasts. Lightweight, but tough enough to withstand even the harshest of blows.',
  icon: jiaPlatePlusIcon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'bodyForging',
};

export const jiaPlateIV: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('coreFormation', 0.7),
  stats: {
    defense: getClothingDefense('coreFormation', 1.5),
    barrierMitigation: 6,
  },
  name: 'Jia Plate (IV)',
  description:
    'Armour refined from the remains of a number of spirit beasts. Lightweight, but tough enough to withstand even the harshest of blows.',
  icon: jiaPlateIcon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'coreFormation',
};

export const jiaPlatePlusIV: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('coreFormation', 0.8),
  stats: {
    defense: getClothingDefense('coreFormation', 2),
    barrierMitigation: 13,
  },
  name: 'Jia Plate+ (IV)',
  description:
    'Perfect armour refined from the remains of a number of spirit beasts. Lightweight, but tough enough to withstand even the harshest of blows.',
  icon: jiaPlatePlusIcon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'coreFormation',
};

export const jiaPlateV: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('pillarCreation', 0.7),
  stats: {
    defense: getClothingDefense('pillarCreation', 1.5),
    barrierMitigation: 6,
  },
  name: 'Jia Plate (V)',
  description:
    'Armour refined from the remains of a number of spirit beasts. Lightweight, but tough enough to withstand even the harshest of blows.',
  icon: jiaPlateIcon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'pillarCreation',
};

export const jiaPlatePlusV: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('pillarCreation', 0.8),
  stats: {
    defense: getClothingDefense('pillarCreation', 2),
    barrierMitigation: 13,
  },
  name: 'Jia Plate+ (V)',
  description:
    'Perfect armour refined from the remains of a number of spirit beasts. Lightweight, but tough enough to withstand even the harshest of blows.',
  icon: jiaPlatePlusIcon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'pillarCreation',
};

export const jiaPlateSV: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('pillarCreation', 0.9),
  stats: {
    defense: getClothingDefense('pillarCreation', 2.3),
    barrierMitigation: 17,
  },
  name: 'Jia Plate S (V)',
  description:
    'Sublimely perfect armour refined from the remains of a number of spirit beasts. Lightweight, but tough enough to withstand even the harshest of blows.',
  icon: jiaPlatePlusIcon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'pillarCreation',
  upgradeHarmonies: jiaPlateUpgradeHarmonies,
};

export const jiaPlateVI: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('lifeFlourishing', 0.7),
  stats: {
    defense: getClothingDefense('lifeFlourishing', 1.5),
    barrierMitigation: 6,
  },
  name: 'Jia Plate (VI)',
  description:
    'Armour refined from the remains of a number of spirit beasts. Lightweight, but tough enough to withstand even the harshest of blows.',
  icon: jiaPlateIcon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'lifeFlourishing',
};

export const jiaPlatePlusVI: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('lifeFlourishing', 0.8),
  stats: {
    defense: getClothingDefense('lifeFlourishing', 2),
    barrierMitigation: 13,
  },
  name: 'Jia Plate+ (VI)',
  description:
    'Perfect armour refined from the remains of a number of spirit beasts. Lightweight, but tough enough to withstand even the harshest of blows.',
  icon: jiaPlatePlusIcon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'lifeFlourishing',
};

export const jiaPlateSVI: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('lifeFlourishing', 0.9),
  stats: {
    defense: getClothingDefense('lifeFlourishing', 2.3),
    barrierMitigation: 17,
  },
  name: 'Jia Plate S (VI)',
  description:
    'Sublimely perfect armour refined from the remains of a number of spirit beasts. Lightweight, but tough enough to withstand even the harshest of blows.',
  icon: jiaPlatePlusIcon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'lifeFlourishing',
  upgradeHarmonies: jiaPlateUpgradeHarmonies,
};

export const jiaPlate = [
  jiaPlateI,
  jiaPlatePlusI,
  jiaPlateIV,
  jiaPlatePlusIV,
  jiaPlateV,
  jiaPlatePlusV,
  jiaPlateSV,
  jiaPlateVI,
  jiaPlatePlusVI,
  jiaPlateSVI,
];
