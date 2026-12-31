import { ClothingItem } from '../../../types/item';
import { getClothingDefense } from '../../../util/entityUtils';
import { getClothingCharisma } from '../../../util/getClothingCharisma';

import icon from '../../../assets/item/clothing/echoingWall.png';

export const echoingWall: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('qiCondensation', 0.8),
  stats: {
    defense: getClothingDefense('qiCondensation', 2),
    barrierMitigation: 7,
  },
  name: 'Echoing Wall',
  description:
    'Crafted from the remains of the Emperors court within a Mystical Region, this armour set deflects all attacks that strike it, allowing the wearer to fight on unharmed.',
  icon: icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'qiCondensation',
};

export const echoingWallPlus: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('qiCondensation', 1),
  stats: {
    defense: getClothingDefense('qiCondensation', 2.5),
    barrierMitigation: 14,
  },
  name: 'Echoing Wall+',
  description:
    'Crafted from the remains of the Emperors court within a Mystical Region, this armour set deflects all attacks that strike it, allowing the wearer to fight on unharmed.',
  icon: icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'qiCondensation',
};

export const echoingWalls = [echoingWall, echoingWallPlus];
