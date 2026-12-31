import { TalismanItem } from '../../../types/item';

import icon from '../../../assets/item/talisman/purityTalisman.png';
import { bloodReservoir } from '../../techniques/blood/blood';

export const purityTalismanIII: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: bloodReservoir,
      buffStacks: {
        value: 15,
        stat: undefined,
      },
    },
  ],
  name: 'Purity Talisman (III)',
  description:
    'This talisman fortifies the bearers blood on command, allowing them to resist the ravages of the blood arts.',
  icon: icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'qiCondensation',
};

export const purityTalismanPlusIII: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: bloodReservoir,
      buffStacks: {
        value: 20,
        stat: undefined,
      },
    },
  ],
  name: 'Purity Talisman+ (III)',
  description:
    'This talisman fortifies the bearers blood on command, allowing them to resist the ravages of the blood arts.',
  icon: icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'qiCondensation',
};

export const purityTalismanIV: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: bloodReservoir,
      buffStacks: {
        value: 25,
        stat: undefined,
      },
    },
  ],
  name: 'Purity Talisman (IV)',
  description:
    'This talisman fortifies the bearers blood on command, allowing them to resist the ravages of the blood arts.',
  icon: icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'coreFormation',
};

export const purityTalismanPlusIV: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: bloodReservoir,
      buffStacks: {
        value: 30,
        stat: undefined,
      },
    },
  ],
  name: 'Purity Talisman+ (IV)',
  description:
    'This talisman fortifies the bearers blood on command, allowing them to resist the ravages of the blood arts.',
  icon: icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'coreFormation',
};

export const purityTalismanV: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: bloodReservoir,
      buffStacks: {
        value: 40,
        stat: undefined,
      },
    },
  ],
  name: 'Purity Talisman (V)',
  description:
    'This talisman fortifies the bearers blood on command, allowing them to resist the ravages of the blood arts.',
  icon: icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'pillarCreation',
};

export const purityTalismans = [
  purityTalismanIII,
  purityTalismanPlusIII,
  purityTalismanIV,
  purityTalismanPlusIV,
  purityTalismanV,
];
