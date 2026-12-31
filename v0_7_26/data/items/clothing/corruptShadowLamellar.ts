import { ClothingItem } from '../../../types/item';
import { expectedPowerPerMuscle } from '../../../types/stat';
import { getClothingDefense, getScaledStat } from '../../../util/entityUtils';
import { getClothingCharisma } from '../../../util/getClothingCharisma';
import { shadowSickness } from '../../mine/shadowSickness';

import icon from '../../../assets/item/clothing/corruptShadowLamellar.png';

export const corruptShadowLamellarII: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('coreFormation', 0.1),
  stats: {
    defense: getClothingDefense('coreFormation', 0.7),
    power: Math.floor(getScaledStat('coreFormation', 'Early', expectedPowerPerMuscle) * 0.2),
    critchance: 1,
    critmultiplier: 10,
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
  name: 'Corrupt Shadow Lamellar (Shattered)',
  description:
    'Lamellar infested with the corrupting shadows of the Yinying depths. Though such corrupt forces grant the wearer great power, it is not without cost. Simple contact with the armour slowly saps the lifeforce of the contactee, and as such few are able to wear this armour for long. This particular piece is almost entirely shattered, and as such is barely functional.',
  icon,
  stacks: 0,
  rarity: 'qitouched',
  realm: 'coreFormation',
};

export const corruptShadowLamellarIII: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('coreFormation', 0.2),
  stats: {
    defense: getClothingDefense('coreFormation', 0.8),
    power: Math.floor(getScaledStat('coreFormation', 'Early', expectedPowerPerMuscle) * 0.25),
    critchance: 2,
    critmultiplier: 20,
  },
  buffs: [
    {
      buff: shadowSickness,
      buffStacks: {
        value: 2,
        stat: undefined,
      },
    },
  ],
  name: 'Corrupt Shadow Lamellar (Fractured)',
  description:
    'Lamellar infested with the corrupting shadows of the Yinying depths. Though such corrupt forces grant the wearer great power, it is not without cost. Simple contact with the armour slowly saps the lifeforce of the contactee, and as such few are able to wear this armour for long. This particular piece is heavily fractured, and as such is barely functional.',
  icon,
  stacks: 0,
  rarity: 'empowered',
  realm: 'coreFormation',
};

export const corruptShadowLamellarIV: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('coreFormation', 0.3),
  stats: {
    defense: getClothingDefense('coreFormation', 0.9),
    power: Math.floor(getScaledStat('coreFormation', 'Early', expectedPowerPerMuscle) * 0.3),
    critchance: 3,
    critmultiplier: 30,
  },
  buffs: [
    {
      buff: shadowSickness,
      buffStacks: {
        value: 3,
        stat: undefined,
      },
    },
  ],
  name: 'Corrupt Shadow Lamellar (Damaged)',
  description:
    'Lamellar infested with the corrupting shadows of the Yinying depths. Though such corrupt forces grant the wearer great power, it is not without cost. Simple contact with the armour slowly saps the lifeforce of the contactee, and as such few are able to wear this armour for long. This particular piece is damaged in many places, but still functional.',
  icon,
  stacks: 0,
  rarity: 'resplendent',
  realm: 'coreFormation',
};

export const corruptShadowLamellarV: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('coreFormation', 0.4),
  stats: {
    defense: getClothingDefense('coreFormation', 1),
    power: Math.floor(getScaledStat('coreFormation', 'Early', expectedPowerPerMuscle) * 0.35),
    critchance: 4,
    critmultiplier: 40,
  },
  buffs: [
    {
      buff: shadowSickness,
      buffStacks: {
        value: 4,
        stat: undefined,
      },
    },
  ],
  name: 'Corrupt Shadow Lamellar (Unblemished)',
  description:
    'Lamellar infested with the corrupting shadows of the Yinying depths. Though such corrupt forces grant the wearer great power, it is not without cost. Simple contact with the armour slowly saps the lifeforce of the contactee, and as such few are able to wear this armour for long. This particular piece is entirely unblemished, and radiates with awful power.',
  icon,
  stacks: 0,
  rarity: 'incandescent',
  realm: 'coreFormation',
};

export const corruptShadowLamellars = [
  corruptShadowLamellarII,
  corruptShadowLamellarIII,
  corruptShadowLamellarIV,
  corruptShadowLamellarV,
];
