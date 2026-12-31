import { ClothingItem, expectedPowerPerMuscle } from '../../../types';
import { getClothingDefense, getScaledStat } from '../../../util/entityUtils';
import { getClothingCharisma } from '../../../util/getClothingCharisma';
import { shadowSickness } from '../../mine/shadowSickness';

import icon from '../../../assets/item/clothing/darkCrossPlate.png';

export const darkCrossPlateR3: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('pillarCreation', 0.2),
  stats: {
    defense: getClothingDefense('pillarCreation', 0.8),
    power: Math.floor(getScaledStat('pillarCreation', 'Early', expectedPowerPerMuscle) * 0.25),
    critchance: 3,
    critmultiplier: 30,
  },
  buffs: [
    {
      buff: shadowSickness,
      buffStacks: {
        value: 6,
        stat: undefined,
      },
    },
  ],
  name: 'Dark Cross Plate (Tainted)',
  description:
    'Ancient protective plate, infused and empowered to the point of being almost sentient. A portion of the shadows strengthens the wearer, but such power comes at a deadly cost.',
  icon,
  stacks: 0,
  rarity: 'empowered',
  realm: 'pillarCreation',
};

export const darkCrossPlateR4: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('pillarCreation', 0.3),
  stats: {
    defense: getClothingDefense('pillarCreation', 0.9),
    power: Math.floor(getScaledStat('pillarCreation', 'Early', expectedPowerPerMuscle) * 0.3),
    critchance: 4,
    critmultiplier: 40,
  },
  buffs: [
    {
      buff: shadowSickness,
      buffStacks: {
        value: 6,
        stat: undefined,
      },
    },
  ],
  name: 'Dark Cross Plate (Ominous)',
  description:
    'Ancient protective plate, infused and empowered to the point of being almost sentient. A portion of the shadows strengthens the wearer, but such power comes at a deadly cost.',
  icon,
  stacks: 0,
  rarity: 'resplendent',
  realm: 'pillarCreation',
};

export const darkCrossPlateR5: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('pillarCreation', 0.4),
  stats: {
    defense: getClothingDefense('pillarCreation', 1),
    power: Math.floor(getScaledStat('pillarCreation', 'Early', expectedPowerPerMuscle) * 0.35),
    critchance: 5,
    critmultiplier: 50,
  },
  buffs: [
    {
      buff: shadowSickness,
      buffStacks: {
        value: 6,
        stat: undefined,
      },
    },
  ],
  name: 'Dark Cross Plate (Seething)',
  description:
    'Ancient protective plate, infused and empowered to the point of being almost sentient. A portion of the shadows strengthens the wearer, but such power comes at a deadly cost.',
  icon,
  stacks: 0,
  rarity: 'incandescent',
  realm: 'pillarCreation',
};

export const darkCrossPlates = [darkCrossPlateR3, darkCrossPlateR4, darkCrossPlateR5];
