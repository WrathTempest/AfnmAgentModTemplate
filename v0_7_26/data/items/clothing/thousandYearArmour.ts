import { ClothingItem } from '../../../types/item';
import { getClothingDefense } from '../../../util/entityUtils';

import icon from '../../../assets/item/clothing/thousandYearArmour.png';
import { getClothingCharisma } from '../../../util/getClothingCharisma';

export const thousandYearArmour: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('meridianOpening', 1),
  stats: {
    defense: getClothingDefense('meridianOpening', 2.9),
    barrierMitigation: 15,
  },
  name: 'Thousand Year Armour',
  description:
    'Armour refined from the reclaimed remains of ancient equipment, recovered from the depths of the Yinying Mine. A thousand years of qi are encased within, giving an almost unrivalled defensive power.',
  icon: icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'meridianOpening',
};

export const hundredYearArmour: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('meridianOpening', 0.7),
  stats: {
    defense: getClothingDefense('meridianOpening', 2.3),
    barrierMitigation: 8,
  },
  name: 'Hundred Year Armour',
  description:
    'Armour refined from the reclaimed remains of ancient equipment, recovered from the depths of the Yinying Mine. A hundred years of qi are encased within, giving an almost unrivalled defensive power.',
  icon: icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'meridianOpening',
};

export const ancientArmour = [thousandYearArmour, hundredYearArmour];
