import { getFlatHealth } from '../../../util/battleLengthToTTK';
import { ClothingItem } from '../../../types/item';

import { getClothingDefense } from '../../../util/entityUtils';
import { getClothingCharisma } from '../../../util/getClothingCharisma';

import icon from '../../../assets/item/clothing/petalGown.png';
import { getMaxToxicity } from '../../../util/getMaxToxicity';

export const petalGownIII: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('qiCondensation', 1.5),
  stats: {
    defense: getClothingDefense('qiCondensation', 0.5),
    maxtoxicity: Math.floor(getMaxToxicity('qiCondensation') * 0.1),
    maxbarrier: Math.floor(getFlatHealth('qiCondensation', 'Early') * 0.1),
    blossomBoost: 10,
  },
  name: 'Petal Gown (III)',
  description:
    "This elegant gown is adorned with intricate petals, each marked with a tiny formation. Together they enhance the wearer's natural resistance to the ravages of pills, and boost their affinity with blossom techniques.",
  icon: icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'qiCondensation',
};

export const petalGownPlusIII: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('qiCondensation', 1.8),
  stats: {
    defense: getClothingDefense('qiCondensation', 0.5),
    maxtoxicity: Math.floor(getMaxToxicity('qiCondensation') * 0.2),
    maxbarrier: Math.floor(getFlatHealth('qiCondensation', 'Early') * 0.2),
    blossomBoost: 20,
  },
  name: 'Petal Gown+ (III)',
  description:
    "This elegant gown is adorned with intricate petals, each marked with a tiny formation. Together they enhance the wearer's natural resistance to the ravages of pills, and boost their affinity with blossom techniques.",
  icon: icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'qiCondensation',
};

export const petalGownIV: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('coreFormation', 1.5),
  stats: {
    defense: getClothingDefense('coreFormation', 0.5),
    maxtoxicity: Math.floor(getMaxToxicity('coreFormation') * 0.1),
    maxbarrier: Math.floor(getFlatHealth('coreFormation', 'Early') * 0.1),
    blossomBoost: 10,
  },
  name: 'Petal Gown (IV)',
  description:
    "This elegant gown is adorned with intricate petals, each marked with a tiny formation. Together they enhance the wearer's natural resistance to the ravages of pills, and boost their affinity with blossom techniques.",
  icon: icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'coreFormation',
};

export const petalGown = [petalGownIII, petalGownPlusIII, petalGownIV];
