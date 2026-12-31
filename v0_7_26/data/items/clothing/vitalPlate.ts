import { getFlatHealth } from '../../../util/battleLengthToTTK';
import { ClothingItem } from '../../../types/item';

import icon from '../../../assets/item/clothing/vitalPlate.png';
import { getClothingCharisma } from '../../../util/getClothingCharisma';
import { getClothingDefense } from '../../../util/entityUtils';

export const vitalPlateI: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('bodyForging', 0.6),
  stats: {
    maxhp: Math.floor(getFlatHealth('bodyForging', 'Early') * 0.1),
    defense: getClothingDefense('bodyForging', 1.5),
    barrierMitigation: 5,
  },
  name: 'Vital Plate (I)',
  description:
    'This set of armour is infused with a faint healing and reinforcing formation, allowing the wearer to fight for longer and shrug off blows that would normally have put them down.',
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'bodyForging',
};

export const vitalPlateII: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('meridianOpening', 0.6),
  stats: {
    maxhp: Math.floor(getFlatHealth('meridianOpening', 'Early') * 0.1),
    defense: getClothingDefense('meridianOpening', 1.5),
    barrierMitigation: 5,
  },
  name: 'Vital Plate (II)',
  description:
    'This set of armour is infused with a faint healing and reinforcing formation, allowing the wearer to fight for longer and shrug off blows that would normally have put them down.',
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'meridianOpening',
};

export const vitalPlatePlusII: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('meridianOpening', 0.7),
  stats: {
    maxhp: Math.floor(getFlatHealth('meridianOpening', 'Early') * 0.2),
    defense: getClothingDefense('meridianOpening', 2),
    barrierMitigation: 10,
  },
  name: 'Vital Plate+ (II)',
  description:
    'This set of armour is infused with a faint healing and reinforcing formation, allowing the wearer to fight for longer and shrug off blows that would normally have put them down.',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'meridianOpening',
};

export const vitalPlateIII: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('qiCondensation', 0.6),
  stats: {
    maxhp: Math.floor(getFlatHealth('qiCondensation', 'Early') * 0.1),
    defense: getClothingDefense('qiCondensation', 1.5),
    barrierMitigation: 4,
  },
  name: 'Vital Plate (III)',
  description:
    'This set of armour is infused with a faint healing and reinforcing formation, allowing the wearer to fight for longer and shrug off blows that would normally have put them down.',
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'qiCondensation',
};

export const vitalPlatePlusIII: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('qiCondensation', 0.7),
  stats: {
    maxhp: Math.floor(getFlatHealth('qiCondensation', 'Early') * 0.2),
    defense: getClothingDefense('qiCondensation', 2),
    barrierMitigation: 8,
  },
  name: 'Vital Plate+ (III)',
  description:
    'This set of armour is infused with a faint healing and reinforcing formation, allowing the wearer to fight for longer and shrug off blows that would normally have put them down.',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'qiCondensation',
};

export const vitalPlate = [
  vitalPlateI,
  vitalPlateII,
  vitalPlatePlusII,
  vitalPlateIII,
  vitalPlatePlusIII,
];
