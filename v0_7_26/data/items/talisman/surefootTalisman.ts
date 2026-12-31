import { TalismanItem } from '../../../types/item';
import { flow } from '../../techniques/fist/flow';

import icon from '../../../assets/item/talisman/surefootTalisman.png';

export const surefootTalismanIII: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: {
        name: 'Surefoot Talisman (III)',
        icon: icon,
        canStack: true,
        stats: undefined,
        onRoundStartEffects: [
          {
            kind: 'buffSelf',
            buff: flow,
            amount: {
              value: 4,
              stat: undefined,
            },
          },
          {
            kind: 'add',
            amount: {
              value: -1,
              stat: undefined,
            },
          },
        ],
        stacks: 1,
      },
      buffStacks: {
        value: 3,
        stat: undefined,
      },
    },
  ],
  name: 'Surefoot Talisman (III)',
  description:
    'A talisman that enhances the wearers sense of balance and self, allowing them to manipulate their body in precise ways to destructive effect.',
  icon: icon,
  stacks: 0,
  rarity: 'empowered',
  realm: 'qiCondensation',
};

export const surefootTalismanPlusIII: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: {
        name: 'Surefoot Talisman+ (III)',
        icon: icon,
        canStack: true,
        stats: undefined,
        onRoundStartEffects: [
          {
            kind: 'buffSelf',
            buff: flow,
            amount: {
              value: 4,
              stat: undefined,
            },
          },
          {
            kind: 'add',
            amount: {
              value: -1,
              stat: undefined,
            },
          },
        ],
        stacks: 1,
      },
      buffStacks: {
        value: 4,
        stat: undefined,
      },
    },
  ],
  name: 'Surefoot Talisman+ (III)',
  description:
    'A talisman that enhances the wearers sense of balance and self, allowing them to manipulate their body in precise ways to destructive effect.',
  icon: icon,
  stacks: 0,
  rarity: 'resplendent',
  realm: 'qiCondensation',
};

export const surefootTalismanIV: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: {
        name: 'Surefoot Talisman (IV)',
        icon: icon,
        canStack: true,
        stats: undefined,
        onRoundStartEffects: [
          {
            kind: 'buffSelf',
            buff: flow,
            amount: {
              value: 5,
              stat: undefined,
            },
          },
          {
            kind: 'add',
            amount: {
              value: -1,
              stat: undefined,
            },
          },
        ],
        stacks: 1,
      },
      buffStacks: {
        value: 4,
        stat: undefined,
      },
    },
  ],
  name: 'Surefoot Talisman (IV)',
  description:
    'A talisman that enhances the wearers sense of balance and self, allowing them to manipulate their body in precise ways to destructive effect.',
  icon: icon,
  stacks: 0,
  rarity: 'empowered',
  realm: 'coreFormation',
};

export const surefootTalismanPlusIV: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: {
        name: 'Surefoot Talisman+ (IV)',
        icon: icon,
        canStack: true,
        stats: undefined,
        onRoundStartEffects: [
          {
            kind: 'buffSelf',
            buff: flow,
            amount: {
              value: 5,
              stat: undefined,
            },
          },
          {
            kind: 'add',
            amount: {
              value: -1,
              stat: undefined,
            },
          },
        ],
        stacks: 1,
      },
      buffStacks: {
        value: 5,
        stat: undefined,
      },
    },
  ],
  name: 'Surefoot Talisman+ (IV)',
  description:
    'A talisman that enhances the wearers sense of balance and self, allowing them to manipulate their body in precise ways to destructive effect.',
  icon: icon,
  stacks: 0,
  rarity: 'resplendent',
  realm: 'coreFormation',
};

export const surefootTalismanV: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: {
        name: 'Surefoot Talisman (V)',
        icon: icon,
        canStack: true,
        stats: undefined,
        onRoundStartEffects: [
          {
            kind: 'buffSelf',
            buff: flow,
            amount: {
              value: 6,
              stat: undefined,
            },
          },
          {
            kind: 'add',
            amount: {
              value: -1,
              stat: undefined,
            },
          },
        ],
        stacks: 1,
      },
      buffStacks: {
        value: 4,
        stat: undefined,
      },
    },
  ],
  name: 'Surefoot Talisman (V)',
  description:
    'A talisman that enhances the wearers sense of balance and self, allowing them to manipulate their body in precise ways to destructive effect.',
  icon: icon,
  stacks: 0,
  rarity: 'empowered',
  realm: 'pillarCreation',
};

export const surefootTalismans = [
  surefootTalismanIII,
  surefootTalismanPlusIII,
  surefootTalismanIV,
  surefootTalismanPlusIV,
  surefootTalismanV,
];
