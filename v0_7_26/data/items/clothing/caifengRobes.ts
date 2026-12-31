import { ClothingItem } from '../../../types/item';
import { getClothingDefense } from '../../../util/entityUtils';
import { getClothingCharisma } from '../../../util/getClothingCharisma';

import icon from '../../../assets/item/clothing/caifengRobe.png';

export const caifengRobes: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('qiCondensation', 2.5),
  stats: {
    defense: getClothingDefense('qiCondensation', 0.1),
  },
  name: 'Caifeng Robes',
  description:
    'Robes produced by the prestigious Caifeng weavers in the style that is currently deemed fashionable by the noble families. Dazzling and eye-catching, no noble scion would dream of arriving at an event without wearing an outfit at least as good as this.',
  icon: icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'qiCondensation',
  valueTier: 8,
};

export const caifengRobesPlus: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('coreFormation', 2.5),
  stats: {
    defense: getClothingDefense('coreFormation', 0.1),
  },
  name: 'Caifeng Robes+',
  description:
    'Robes produced by the prestigious Caifeng weavers in the style that is currently deemed fashionable by the noble families. Dazzling and eye-catching, no noble scion would dream of arriving at an event without wearing an outfit at least as good as this.',
  icon: icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'coreFormation',
  valueTier: 10,
};
