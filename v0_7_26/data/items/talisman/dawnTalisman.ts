import { TalismanItem } from '../../../types/item';
import { solarAttunement, sunlight } from '../../techniques/celestial/celestial';

import icon from '../../../assets/item/talisman/dawnTalisman.png';

export const dawnTalismanIII: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: sunlight,
      buffStacks: {
        value: 2,
        stat: undefined,
      },
    },
  ],
  name: 'Dawn Talisman (III)',
  description:
    'This talisman is infused with the burning power of the sun, and can infuse that power into the wielder on command.',
  icon: icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'qiCondensation',
};

export const dawnTalismanPlusIII: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: sunlight,
      buffStacks: {
        value: 3,
        stat: undefined,
      },
    },
  ],
  name: 'Dawn Talisman+ (III)',
  description:
    'This talisman is infused with the burning power of the sun, and can infuse that power into the wielder on command.',
  icon: icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'qiCondensation',
};

export const dawnTalismanIV: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: sunlight,
      buffStacks: {
        value: 3,
        stat: undefined,
      },
    },
    {
      buff: solarAttunement,
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  name: 'Dawn Talisman (IV)',
  description:
    'This talisman is infused with the burning power of the sun, and can infuse that power into the wielder on command.',
  icon: icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'coreFormation',
};

export const dawnTalismanPlusIV: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: sunlight,
      buffStacks: {
        value: 3,
        stat: undefined,
      },
    },
    {
      buff: solarAttunement,
      buffStacks: {
        value: 2,
        stat: undefined,
      },
    },
  ],
  name: 'Dawn Talisman+ (IV)',
  description:
    'This talisman is infused with the burning power of the sun, and can infuse that power into the wielder on command.',
  icon: icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'coreFormation',
};

export const dawnTalismanV: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: sunlight,
      buffStacks: {
        value: 5,
        stat: undefined,
      },
    },
  ],
  name: 'Dawn Talisman (V)',
  description:
    'This talisman is infused with the burning power of the sun, and can infuse that power into the wielder on command.',
  icon: icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'pillarCreation',
};

export const dawnTalismans = [
  dawnTalismanIII,
  dawnTalismanPlusIII,
  dawnTalismanIV,
  dawnTalismanPlusIV,
  dawnTalismanV,
];
