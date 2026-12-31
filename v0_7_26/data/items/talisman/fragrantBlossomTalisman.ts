import { TalismanItem } from '../../../types/item';
import { fragrantBlossom } from '../../techniques/blossom/blossom';

import icon from '../../../assets/item/talisman/fragrantBlossomTalisman.png';

export const fragrantBlossomTalismanI: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: fragrantBlossom,
      buffStacks: {
        value: 5,
        stat: undefined,
      },
    },
  ],
  name: 'Fragrant Blossom Talisman (I)',
  description:
    'A talisman infused with blossom-aspected qi that produces fragrant blossoms on command. An invaluable item for any blossom cultivator.',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'bodyForging',
};

export const fragrantBlossomPlusTalismanI: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: fragrantBlossom,
      buffStacks: {
        value: 7,
        stat: undefined,
      },
    },
  ],
  name: 'Fragrant Blossom Talisman+ (I)',
  description:
    'A perfectly crafted talisman infused with blossom-aspected qi that produces fragrant blossoms on command. An invaluable item for any blossom cultivator.',
  icon: icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'bodyForging',
};

export const fragrantBlossomTalismanII: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: fragrantBlossom,
      buffStacks: {
        value: 8,
        stat: undefined,
      },
    },
  ],
  name: 'Fragrant Blossom Talisman (II)',
  description:
    'A talisman infused with blossom-aspected qi that produces fragrant blossoms on command. An invaluable item for any blossom cultivator.',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'meridianOpening',
};

export const fragrantBlossomTalismanIII: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: fragrantBlossom,
      buffStacks: {
        value: 10,
        stat: undefined,
      },
    },
  ],
  name: 'Fragrant Blossom Talisman (III)',
  description:
    'A talisman infused with blossom-aspected qi that produces fragrant blossoms on command. An invaluable item for any blossom cultivator.',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'qiCondensation',
};

export const fragrantBlossomTalismanIV: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: fragrantBlossom,
      buffStacks: {
        value: 13,
        stat: undefined,
      },
    },
  ],
  name: 'Fragrant Blossom Talisman (IV)',
  description:
    'A talisman infused with blossom-aspected qi that produces fragrant blossoms on command. An invaluable item for any blossom cultivator.',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'coreFormation',
};

export const fragrantBlossomTalismanV: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: fragrantBlossom,
      buffStacks: {
        value: 16,
        stat: undefined,
      },
    },
  ],
  name: 'Fragrant Blossom Talisman (V)',
  description:
    'A talisman infused with blossom-aspected qi that produces fragrant blossoms on command. An invaluable item for any blossom cultivator.',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'pillarCreation',
};

export const fragrantBlossomTalismans = [
  fragrantBlossomTalismanI,
  fragrantBlossomPlusTalismanI,
  fragrantBlossomTalismanII,
  fragrantBlossomTalismanIII,
  fragrantBlossomTalismanIV,
  fragrantBlossomTalismanV,
];
