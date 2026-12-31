import { TalismanItem } from '../../../types/item';
import { expectedPowerPerMuscle } from '../../../types/stat';
import { getScaledStat } from '../../../util/entityUtils';
import { shadowSickness } from '../../mine/shadowSickness';

import icon from '../../../assets/item/talisman/gnawingShadowTalisman.png';

export const corruptShadowTalismanII: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: {
        name: 'Corrupting Shadow',
        icon: icon,
        canStack: false,
        stats: {
          power: {
            value: Math.floor(getScaledStat('coreFormation', 'Late', expectedPowerPerMuscle) * 0.2),
            stat: undefined,
          },
        },
        stacks: 1,
      },
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
    {
      buff: shadowSickness,
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  name: 'Corrupted Shadow Talisman (Shattered)',
  description:
    'A talisman twisted by the powers of shadows that infest the Yinying mine. The bearer of this talisman is granted great strength, but every second it is worn saps their lifeforce. Over the years, the talisman has been shattered, and as such is barely functional.',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'coreFormation',
};

export const corruptShadowTalismanIII: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: {
        name: 'Corrupting Shadow',
        icon: icon,
        canStack: false,
        stats: {
          power: {
            value: Math.floor(getScaledStat('coreFormation', 'Late', expectedPowerPerMuscle) * 0.3),
            stat: undefined,
          },
        },
        stacks: 1,
      },
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
    {
      buff: shadowSickness,
      buffStacks: {
        value: 2,
        stat: undefined,
      },
    },
  ],
  name: 'Corrupted Shadow Talisman (Fractured)',
  description:
    'A talisman twisted by the powers of shadows that infest the Yinying mine. The bearer of this talisman is granted great strength, but every second it is worn saps their lifeforce. Over the years, the talisman has been fractured, and as such is barely functional.',
  icon: icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'coreFormation',
};

export const corruptShadowTalismanIV: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: {
        name: 'Corrupting Shadow',
        icon: icon,
        canStack: false,
        stats: {
          power: {
            value: Math.floor(getScaledStat('coreFormation', 'Late', expectedPowerPerMuscle) * 0.4),
            stat: undefined,
          },
        },
        stacks: 1,
      },
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
    {
      buff: shadowSickness,
      buffStacks: {
        value: 3,
        stat: undefined,
      },
    },
  ],
  name: 'Corrupted Shadow Talisman (Damaged)',
  description:
    'A talisman twisted by the powers of shadows that infest the Yinying mine. The bearer of this talisman is granted great strength, but every second it is worn saps their lifeforce. Over the years, the talisman has been damaged, but still retains some functionality.',
  icon: icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'coreFormation',
};

export const corruptShadowTalismanV: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: {
        name: 'Corrupting Shadow',
        icon: icon,
        canStack: false,
        stats: {
          power: {
            value: Math.floor(getScaledStat('coreFormation', 'Late', expectedPowerPerMuscle) * 0.5),
            stat: undefined,
          },
        },
        stacks: 1,
      },
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
    {
      buff: shadowSickness,
      buffStacks: {
        value: 4,
        stat: undefined,
      },
    },
  ],
  name: 'Corrupted Shadow Talisman (Unblemished)',
  description:
    'A talisman twisted by the powers of shadows that infest the Yinying mine. The bearer of this talisman is granted great strength, but every second it is worn saps their lifeforce. Over the years the talisman has absorbed the shadows, and radiates with awful power.',
  icon: icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'coreFormation',
};

export const corruptShadowTalismans = [
  corruptShadowTalismanII,
  corruptShadowTalismanIII,
  corruptShadowTalismanIV,
  corruptShadowTalismanV,
];
