import { ClothingItem, expectedPowerPerMuscle } from '../../../types';
import { getClothingDefense, getScaledStat } from '../../../util/entityUtils';
import { getClothingCharisma } from '../../../util/getClothingCharisma';
import { shadowSickness } from '../../mine/shadowSickness';

import icon from '../../../assets/item/clothing/shadowTaintedPlate.png';

export const shadowTaintedPlateR3: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('pillarCreation', 0.9),
  stats: {
    defense: getClothingDefense('pillarCreation', 0.8),
  },
  buffs: [
    {
      buff: {
        name: 'Shadow Tainted Plate (Tainted)',
        icon,
        canStack: false,
        stats: {
          power: {
            value: Math.floor(
              getScaledStat('pillarCreation', 'Late', expectedPowerPerMuscle) * 0.105,
            ),
            stat: undefined,
            scaling: shadowSickness.name,
            max: {
              value: Math.floor(
                getScaledStat('coreFormation', 'Late', expectedPowerPerMuscle) * 0.14 * 20,
              ),
              stat: undefined,
            },
          },
          critchance: {
            value: 0.75,
            stat: undefined,
            scaling: shadowSickness.name,
            max: {
              value: 20,
              stat: undefined,
            },
          },
        },
        stacks: 1,
      },
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  name: 'Shadow Tainted Plate (Tainted)',
  description:
    'Plate armour from a long forgotten time, infused by the power of the shadows that infest the Yinying mine. Once, this armour would have been empowered by qi, but now only the touch of the shadows can bring its formations to roaring life.',
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'pillarCreation',
};

export const shadowTaintedPlateR4: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('pillarCreation', 1),
  stats: {
    defense: getClothingDefense('pillarCreation', 0.9),
  },
  buffs: [
    {
      buff: {
        name: 'Shadow Tainted Plate (Ominous)',
        icon,
        canStack: false,
        stats: {
          power: {
            value: Math.floor(
              getScaledStat('pillarCreation', 'Late', expectedPowerPerMuscle) * 0.12,
            ),
            stat: undefined,
            scaling: shadowSickness.name,
            max: {
              value: Math.floor(
                getScaledStat('coreFormation', 'Late', expectedPowerPerMuscle) * 0.16 * 20,
              ),
              stat: undefined,
            },
          },
          critchance: {
            value: 0.75,
            stat: undefined,
            scaling: shadowSickness.name,
            max: {
              value: 20,
              stat: undefined,
            },
          },
        },
        stacks: 1,
      },
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  name: 'Shadow Tainted Plate (Ominous)',
  description:
    'Plate armour from a long forgotten time, infused by the power of the shadows that infest the Yinying mine. Once, this armour would have been empowered by qi, but now only the touch of the shadows can bring its formations to roaring life.',
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'pillarCreation',
};

export const shadowTaintedPlateR5: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('pillarCreation', 1.1),
  stats: {
    defense: getClothingDefense('pillarCreation', 1),
  },
  buffs: [
    {
      buff: {
        name: 'Shadow Tainted Plate (Seething)',
        icon,
        canStack: false,
        stats: {
          power: {
            value: Math.floor(
              getScaledStat('pillarCreation', 'Late', expectedPowerPerMuscle) * 0.135,
            ),
            stat: undefined,
            scaling: shadowSickness.name,
            max: {
              value: Math.floor(
                getScaledStat('coreFormation', 'Late', expectedPowerPerMuscle) * 0.18 * 20,
              ),
              stat: undefined,
            },
          },
          critchance: {
            value: 0.75,
            stat: undefined,
            scaling: shadowSickness.name,
            max: {
              value: 20,
              stat: undefined,
            },
          },
        },
        stacks: 1,
      },
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  name: 'Shadow Tainted Plate (Seething)',
  description:
    'Plate armour from a long forgotten time, infused by the power of the shadows that infest the Yinying mine. Once, this armour would have been empowered by qi, but now only the touch of the shadows can bring its formations to roaring life.',
  icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'pillarCreation',
};

export const shadowTaintedPlates = [
  shadowTaintedPlateR3,
  shadowTaintedPlateR4,
  shadowTaintedPlateR5,
];
