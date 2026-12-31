import { getFlatHealth } from '../../../util/battleLengthToTTK';
import { ClothingItem } from '../../../types/item';

import { getClothingDefense } from '../../../util/entityUtils';
import { getClothingCharisma } from '../../../util/getClothingCharisma';

import icon from '../../../assets/item/clothing/barbedCuirass.png';

export const barbedCuirassIII: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('qiCondensation', 0.6),
  stats: {
    defense: getClothingDefense('qiCondensation', 1.5),
    maxhp: -Math.floor(getFlatHealth('qiCondensation', 'Late') * 0.1),
    bloodBoost: 10,
    critchance: 3,
    critmultiplier: 20,
  },
  name: 'Barbed Cuirass (III)',
  description:
    'This armour is covered in spikes both inside and out. Though this causes constant harm to the wearer, it greatly enhances the potency of any blood techniques wielded by its bearer, and as such it remains a popular design.',
  icon: icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'qiCondensation',
};

export const barbedCuirassPlusIII: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('qiCondensation', 0.7),
  stats: {
    defense: getClothingDefense('qiCondensation', 2),
    maxhp: -Math.floor(getFlatHealth('qiCondensation', 'Late') * 0.1),
    bloodBoost: 20,
    critchance: 7.5,
    critmultiplier: 40,
  },
  name: 'Barbed Cuirass+ (III)',
  description:
    'This armour is covered in spikes both inside and out. Though this causes constant harm to the wearer, it greatly enhances the potency of any blood techniques wielded by its bearer, and as such it remains a popular design.',
  icon: icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'qiCondensation',
};

export const barbedCuirassIV: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('coreFormation', 0.6),
  stats: {
    defense: getClothingDefense('coreFormation', 1.5),
    maxhp: -Math.floor(getFlatHealth('coreFormation', 'Late') * 0.1),
    bloodBoost: 10,
    critchance: 3,
    critmultiplier: 20,
  },
  name: 'Barbed Cuirass (IV)',
  description:
    'This armour is covered in spikes both inside and out. Though this causes constant harm to the wearer, it greatly enhances the potency of any blood techniques wielded by its bearer, and as such it remains a popular design.',
  icon: icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'coreFormation',
};

export const barbedCuirass = [barbedCuirassIII, barbedCuirassPlusIII, barbedCuirassIV];
