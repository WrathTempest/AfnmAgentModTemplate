import { getFlatHealth } from '../../../util/battleLengthToTTK';
import { ClothingItem } from '../../../types/item';
import { getClothingDefense } from '../../../util/entityUtils';
import { getClothingCharisma } from '../../../util/getClothingCharisma';

import icon from '../../../assets/item/clothing/dragonFistWraps.png';

export const dragonFistWrapIII: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('qiCondensation', 0.9),
  stats: {
    defense: getClothingDefense('qiCondensation', 0.5),
    maxhp: Math.floor(getFlatHealth('qiCondensation', 'Early') * 0.12),
    critchance: 3,
    fistBoost: 15,
  },
  name: 'Dragon Fist Wrap (III)',
  description:
    'A combat uniform enhanced with Dragoneye Gold, empowering Fist techniques to strike with many times their usual force.',
  icon: icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'qiCondensation',
};

export const dragonFistWrapPlusIII: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('qiCondensation', 1.1),
  stats: {
    defense: getClothingDefense('qiCondensation', 0.5),
    maxhp: Math.floor(getFlatHealth('qiCondensation', 'Early') * 0.24),
    critchance: 5,
    fistBoost: 25,
  },
  name: 'Dragon Fist Wrap+ (III)',
  description:
    'A combat uniform enhanced with Dragoneye Gold, empowering Fist techniques to strike with many times their usual force.',
  icon: icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'qiCondensation',
};

export const dragonFistWrapIV: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('coreFormation', 0.9),
  stats: {
    defense: getClothingDefense('coreFormation', 0.5),
    maxhp: Math.floor(getFlatHealth('coreFormation', 'Early') * 0.12),
    critchance: 3,
    fistBoost: 15,
  },
  name: 'Dragon Fist Wrap (IV)',
  description:
    'A combat uniform enhanced with Dragoneye Gold, empowering Fist techniques to strike with many times their usual force.',
  icon: icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'coreFormation',
};

export const dragonFistWraps = [dragonFistWrapIII, dragonFistWrapPlusIII, dragonFistWrapIV];
