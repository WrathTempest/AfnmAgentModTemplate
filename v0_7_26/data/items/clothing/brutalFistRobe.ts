import { ClothingItem } from '../../../types/item';

import icon from '../../../assets/item/clothing/brutalFistRobe.png';
import { getClothingDefense, getScaledStat } from '../../../util/entityUtils';
import { getClothingCharisma } from '../../../util/getClothingCharisma';
import { expectedPowerPerMuscle } from '../../../types/stat';

export const brutalFistRobeII: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('meridianOpening', 0.8),
  stats: {
    defense: getClothingDefense('meridianOpening', 0.35),
    power: Math.floor(getScaledStat('meridianOpening', 'Early', expectedPowerPerMuscle) * 0.05),
    critchance: 2.5,
  },
  name: 'Brutal Fist Robe (II)',
  description:
    'Forgoing defence for a brutal attack, this robe enhances the bearer to strike fast and true.',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'meridianOpening',
};

export const brutalFistRobePlusII: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('meridianOpening', 0.9),
  stats: {
    defense: getClothingDefense('meridianOpening', 0.45),
    power: Math.floor(getScaledStat('meridianOpening', 'Early', expectedPowerPerMuscle) * 0.075),
    critchance: 4,
  },
  name: 'Brutal Fist Robe+ (II)',
  description:
    'Forgoing defence for a brutal attack, this robe enhances the bearer to strike fast and true.',
  icon: icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'meridianOpening',
};

export const brutalFistRobeIII: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('qiCondensation', 0.8),
  stats: {
    defense: getClothingDefense('qiCondensation', 0.35),
    power: Math.floor(getScaledStat('qiCondensation', 'Early', expectedPowerPerMuscle) * 0.05),
    critchance: 2.5,
  },
  name: 'Brutal Fist Robe (III)',
  description:
    'Forgoing defence for a brutal attack, this robe enhances the bearer to strike fast and true.',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'qiCondensation',
};

export const brutalFistRobePlusIII: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('qiCondensation', 0.9),
  stats: {
    defense: getClothingDefense('qiCondensation', 0.45),
    power: Math.floor(getScaledStat('qiCondensation', 'Early', expectedPowerPerMuscle) * 0.075),
    critchance: 4,
  },
  name: 'Brutal Fist Robe+ (III)',
  description:
    'Forgoing defence for a brutal attack, this robe enhances the bearer to strike fast and true.',
  icon: icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'qiCondensation',
};

export const brutalFistRobeIV: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('coreFormation', 0.8),
  stats: {
    defense: getClothingDefense('coreFormation', 0.35),
    power: Math.floor(getScaledStat('coreFormation', 'Early', expectedPowerPerMuscle) * 0.05),
    critchance: 5,
  },
  name: 'Brutal Fist Robe (IV)',
  description:
    'Forgoing defence for a brutal attack, this robe enhances the bearer to strike fast and true.',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'coreFormation',
};

export const brutalFistRobe = [
  brutalFistRobeII,
  brutalFistRobePlusII,
  brutalFistRobeIII,
  brutalFistRobePlusIII,
  brutalFistRobeIV,
];
