import { getFlatHealth } from '../../../util/battleLengthToTTK';
import { ClothingItem } from '../../../types/item';

import { getClothingDefense } from '../../../util/entityUtils';
import { getClothingCharisma } from '../../../util/getClothingCharisma';

import icon from '../../../assets/item/clothing/nightshadeRobe.png';

export const nightshadeRobeIII: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('qiCondensation', 1.2),
  stats: {
    defense: getClothingDefense('qiCondensation', 0.5),
    maxbarrier: Math.floor(getFlatHealth('qiCondensation', 'Early') * 0.2),
    celestialBoost: 10,
  },
  name: 'Nightshade Robe (III)',
  description:
    'The majesty of the heavens at night is reflected in the delicate stitching of this robe. A shard of a falling star brings this pattern to shimmering life, causing the wearer to phase partially in an out of existence, greatly increasing their resistance to damage.',
  icon: icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'qiCondensation',
};

export const nightshadeRobePlusIII: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('qiCondensation', 1.8),
  stats: {
    defense: getClothingDefense('qiCondensation', 0.5),
    maxbarrier: Math.floor(getFlatHealth('qiCondensation', 'Early') * 0.4),
    celestialBoost: 20,
  },
  name: 'Nightshade Robe+ (III)',
  description:
    'The majesty of the heavens at night is reflected in the delicate stitching of this robe. A shard of a falling star brings this pattern to shimmering life, causing the wearer to phase partially in an out of existence, greatly increasing their resistance to damage.',
  icon: icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'qiCondensation',
};

export const nightshadeRobeIV: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('coreFormation', 1.2),
  stats: {
    defense: getClothingDefense('coreFormation', 0.5),
    maxbarrier: Math.floor(getFlatHealth('coreFormation', 'Early') * 0.2),
    celestialBoost: 10,
  },
  name: 'Nightshade Robe (IV)',
  description:
    'The majesty of the heavens at night is reflected in the delicate stitching of this robe. A shard of a falling star brings this pattern to shimmering life, causing the wearer to phase partially in an out of existence, greatly increasing their resistance to damage.',
  icon: icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'coreFormation',
};

export const nightshadeRobe = [nightshadeRobeIII, nightshadeRobePlusIII, nightshadeRobeIV];
