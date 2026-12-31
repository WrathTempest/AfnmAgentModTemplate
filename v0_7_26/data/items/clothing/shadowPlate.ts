import { ClothingItem } from '../../../types/item';
import { expectedPowerPerMuscle } from '../../../types/stat';
import { getClothingDefense, getScaledStat } from '../../../util/entityUtils';
import { getClothingCharisma } from '../../../util/getClothingCharisma';
import { shadowSickness } from '../../mine/shadowSickness';

import icon from '../../../assets/item/clothing/shadowPlate.png';

export const shadowPlate: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('qiCondensation', 0.3),
  stats: {
    defense: getClothingDefense('qiCondensation', 1),
    power: Math.floor(getScaledStat('qiCondensation', 'Early', expectedPowerPerMuscle) * 0.2),
    critchance: 2.5,
    barrierMitigation: 3,
  },
  buffs: [
    {
      buff: shadowSickness,
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  name: 'Shadow Plate',
  description:
    'Armour crafted with the power of the shadows within the Yinying depths. Though such corrupt forces grant the wearer great power, it is not without cost. Simple contact with the armour slowly saps the lifeforce of the contactee, and as such few are able to wear this armour for long.',
  icon: icon,
  stacks: 0,
  rarity: 'empowered',
  realm: 'qiCondensation',
};

export const shadowPlatePlus: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('qiCondensation', 0.4),
  stats: {
    defense: getClothingDefense('qiCondensation', 1.3),
    power: Math.floor(getScaledStat('qiCondensation', 'Early', expectedPowerPerMuscle) * 0.35),
    critchance: 2.5,
    barrierMitigation: 6,
  },
  buffs: [
    {
      buff: shadowSickness,
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  name: 'Shadow Plate+',
  description:
    'Armour crafted with the power of the shadows within the Yinying depths. Though such corrupt forces grant the wearer great power, it is not without cost. Simple contact with the armour slowly saps the lifeforce of the contactee, and as such few are able to wear this armour for long.',
  icon: icon,
  stacks: 0,
  rarity: 'resplendent',
  realm: 'qiCondensation',
};

export const shadowPlates = [shadowPlate, shadowPlatePlus];
