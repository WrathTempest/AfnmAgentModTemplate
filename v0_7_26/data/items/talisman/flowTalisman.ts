import { TalismanItem } from '../../../types/item';
import { flow } from '../../techniques/fist/flow';

import icon from '../../../assets/item/talisman/flowTalisman.png';
import { deadlyFocus } from '../../techniques/fist/deadlyFocus';

export const flowTalismanI: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: flow,
      buffStacks: {
        value: 4,
        stat: undefined,
      },
    },
  ],
  name: 'Flow Talisman (I)',
  description:
    'A talisman infused with fist-aspected qi. Allows the wearer to instantly spring into the flow of combat.',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'bodyForging',
};

export const flowTalismanPlusI: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: flow,
      buffStacks: {
        value: 7,
        stat: undefined,
      },
    },
    {
      buff: deadlyFocus,
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  name: 'Flow Talisman+ (I)',
  description:
    'A perfectly crafted talisman infused with fist-aspected qi. Allows the wearer to instantly spring into the flow of combat.',
  icon: icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'bodyForging',
};

export const flowTalismanII: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: flow,
      buffStacks: {
        value: 7,
        stat: undefined,
      },
    },
  ],
  name: 'Flow Talisman (II)',
  description:
    'A talisman infused with fist-aspected qi. Allows the wearer to instantly spring into the flow of combat.',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'meridianOpening',
};

export const flowTalismanIII: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: flow,
      buffStacks: {
        value: 8,
        stat: undefined,
      },
    },
  ],
  name: 'Flow Talisman (III)',
  description:
    'A talisman infused with fist-aspected qi. Allows the wearer to instantly spring into the flow of combat.',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'qiCondensation',
};

export const flowTalismanIV: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: flow,
      buffStacks: {
        value: 10,
        stat: undefined,
      },
    },
  ],
  name: 'Flow Talisman (IV)',
  description:
    'A talisman infused with fist-aspected qi. Allows the wearer to instantly spring into the flow of combat.',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'coreFormation',
};

export const flowTalismanV: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: flow,
      buffStacks: {
        value: 12,
        stat: undefined,
      },
    },
  ],
  name: 'Flow Talisman (V)',
  description:
    'A talisman infused with fist-aspected qi. Allows the wearer to instantly spring into the flow of combat.',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'pillarCreation',
};

export const flowTalismans = [
  flowTalismanI,
  flowTalismanPlusI,
  flowTalismanII,
  flowTalismanIII,
  flowTalismanIV,
  flowTalismanV,
];
