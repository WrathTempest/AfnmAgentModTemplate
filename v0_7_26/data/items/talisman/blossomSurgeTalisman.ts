import { TalismanItem } from '../../../types/item';
import { fragrantBlossom, ironBlossom, razorBlossom } from '../../techniques/blossom/blossom';

import icon from '../../../assets/item/talisman/blossomSurgeTalisman.png';

export const blossomSurgeTalismanIII: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: fragrantBlossom,
      buffStacks: {
        value: 3,
        stat: undefined,
      },
    },
    {
      buff: razorBlossom,
      buffStacks: {
        value: 3,
        stat: undefined,
      },
    },
    {
      buff: ironBlossom,
      buffStacks: {
        value: 3,
        stat: undefined,
      },
    },
  ],
  name: 'Blossom Surge Talisman (III)',
  description:
    'On activation, an explosion of petals burst from within this talisman, the perfect setup for a blossom cultivator to begin their attack.',
  icon: icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'qiCondensation',
};

export const blossomSurgeTalismanPlusIII: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: fragrantBlossom,
      buffStacks: {
        value: 4,
        stat: undefined,
      },
    },
    {
      buff: razorBlossom,
      buffStacks: {
        value: 4,
        stat: undefined,
      },
    },
    {
      buff: ironBlossom,
      buffStacks: {
        value: 4,
        stat: undefined,
      },
    },
  ],
  name: 'Blossom Surge Talisman+ (III)',
  description:
    'On activation, an explosion of petals burst from within this talisman, the perfect setup for a blossom cultivator to begin their attack.',
  icon: icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'qiCondensation',
};

export const blossomSurgeTalismanIV: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: fragrantBlossom,
      buffStacks: {
        value: 5,
        stat: undefined,
      },
    },
    {
      buff: razorBlossom,
      buffStacks: {
        value: 5,
        stat: undefined,
      },
    },
    {
      buff: ironBlossom,
      buffStacks: {
        value: 5,
        stat: undefined,
      },
    },
  ],
  name: 'Blossom Surge Talisman (IV)',
  description:
    'On activation, an explosion of petals burst from within this talisman, the perfect setup for a blossom cultivator to begin their attack.',
  icon: icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'coreFormation',
};

export const blossomSurgeTalismanPlusIV: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: fragrantBlossom,
      buffStacks: {
        value: 6,
        stat: undefined,
      },
    },
    {
      buff: razorBlossom,
      buffStacks: {
        value: 6,
        stat: undefined,
      },
    },
    {
      buff: ironBlossom,
      buffStacks: {
        value: 6,
        stat: undefined,
      },
    },
  ],
  name: 'Blossom Surge Talisman+ (IV)',
  description:
    'On activation, an explosion of petals burst from within this talisman, the perfect setup for a blossom cultivator to begin their attack.',
  icon: icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'coreFormation',
};

export const blossomSurgeTalismanV: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: fragrantBlossom,
      buffStacks: {
        value: 8,
        stat: undefined,
      },
    },
    {
      buff: razorBlossom,
      buffStacks: {
        value: 8,
        stat: undefined,
      },
    },
    {
      buff: ironBlossom,
      buffStacks: {
        value: 8,
        stat: undefined,
      },
    },
  ],
  name: 'Blossom Surge Talisman (V)',
  description:
    'On activation, an explosion of petals burst from within this talisman, the perfect setup for a blossom cultivator to begin their attack.',
  icon: icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'pillarCreation',
};

export const blossomSurgeTalismans = [
  blossomSurgeTalismanIII,
  blossomSurgeTalismanPlusIII,
  blossomSurgeTalismanIV,
  blossomSurgeTalismanPlusIV,
  blossomSurgeTalismanV,
];
