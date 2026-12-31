import { TalismanItem } from '../../../types';
import { shadowSickness } from '../../mine/shadowSickness';

import icon from '../../../assets/item/talisman/writhingCloakTalisman.png';

export const writhingCloakTalismanR3: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: {
        name: 'Writhing Cloak (Tainted)',
        icon: icon,
        canStack: false,
        stats: {
          maxbarrier: {
            value: 0.04,
            stat: 'maxbarrier',
            scaling: shadowSickness.name,
            max: {
              value: 0.6,
              stat: 'maxbarrier',
            },
          },
          healingBoost: {
            value: -50,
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
        value: 6,
        stat: undefined,
      },
    },
  ],
  name: 'Writhing Cloak Talisman (Tainted)',
  description:
    'Shadows surge from within this talisman, wrapping its wearer in a corrosive and writhing shroud. Blows that would otherwise strike true are turned aside with ease, but the shadows within are hungry for flesh and ever eat away at the cultivator within.',
  icon: icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'pillarCreation',
};

export const writhingCloakTalismanR4: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: {
        name: 'Writhing Cloak (Ominous)',
        icon: icon,
        canStack: false,
        stats: {
          maxbarrier: {
            value: 0.05,
            stat: 'maxbarrier',
            scaling: shadowSickness.name,
            max: {
              value: 0.72,
              stat: 'maxbarrier',
            },
          },
          healingBoost: {
            value: -50,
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
        value: 6,
        stat: undefined,
      },
    },
  ],
  name: 'Writhing Cloak Talisman (Ominous)',
  description:
    'Shadows surge from within this talisman, wrapping its wearer in a corrosive and writhing shroud. Blows that would otherwise strike true are turned aside with ease, but the shadows within are hungry for flesh and ever eat away at the cultivator within.',
  icon: icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'pillarCreation',
};

export const writhingCloakTalismanR5: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: {
        name: 'Writhing Cloak (Seething)',
        icon: icon,
        canStack: false,
        stats: {
          maxbarrier: {
            value: 0.06,
            stat: 'maxbarrier',
            scaling: shadowSickness.name,
            max: {
              value: 0.9,
              stat: 'maxbarrier',
            },
          },
          healingBoost: {
            value: -50,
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
        value: 6,
        stat: undefined,
      },
    },
  ],
  name: 'Writhing Cloak Talisman (Seething)',
  description:
    'Shadows surge from within this talisman, wrapping its wearer in a corrosive and writhing shroud. Blows that would otherwise strike true are turned aside with ease, but the shadows within are hungry for flesh and ever eat away at the cultivator within.',
  icon: icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'pillarCreation',
};

export const writhingCloakTalismans = [
  writhingCloakTalismanR3,
  writhingCloakTalismanR4,
  writhingCloakTalismanR5,
];
