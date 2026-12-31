import { ClothingItem } from '../../../types/item';
import { expectedPowerPerMuscle } from '../../../types/stat';
import { getClothingDefense, getScaledStat } from '../../../util/entityUtils';
import { getClothingCharisma } from '../../../util/getClothingCharisma';

import icon from '../../../assets/item/clothing/armouryCore.png';

export const armouryCoreIII: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('qiCondensation', 0.6),
  stats: {
    defense: getClothingDefense('qiCondensation', 1.7),
    weaponBoost: 10,
    artefactpower: Math.floor(
      getScaledStat('qiCondensation', 'Early', expectedPowerPerMuscle) * 0.075,
    ),
  },
  name: 'Armoury Core (III)',
  description:
    'An array of spirit cores gives this armour set its name. Together with the formation inlaid in its metal, it serves to greatly enhance the wearers ability to multitask, empowering their weapon techniques and infusing their artefacts with even greater destruction forces than ever before.',
  icon: icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'qiCondensation',
};

export const armouryCorePlusIII: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('qiCondensation', 0.75),
  stats: {
    defense: getClothingDefense('qiCondensation', 2),
    weaponBoost: 20,
    artefactpower: Math.floor(
      getScaledStat('qiCondensation', 'Early', expectedPowerPerMuscle) * 0.15,
    ),
  },
  name: 'Armoury Core+ (III)',
  description:
    'An array of spirit cores gives this armour set its name. Together with the formation inlaid in its metal, it serves to greatly enhance the wearers ability to multitask, empowering their weapon techniques and infusing their artefacts with even greater destruction forces than ever before.',
  icon: icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'qiCondensation',
};

export const armouryCoreIV: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('coreFormation', 0.6),
  stats: {
    defense: getClothingDefense('coreFormation', 2.2),
    weaponBoost: 20,
    artefactpower: Math.floor(
      getScaledStat('coreFormation', 'Early', expectedPowerPerMuscle) * 0.15,
    ),
  },
  name: 'Armoury Core (IV)',
  description:
    'An array of spirit cores gives this armour set its name. Together with the formation inlaid in its metal, it serves to greatly enhance the wearers ability to multitask, empowering their weapon techniques and infusing their artefacts with even greater destruction forces than ever before.',
  icon: icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'coreFormation',
};

export const armouryCore = [armouryCoreIII, armouryCorePlusIII, armouryCoreIV];
