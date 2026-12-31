import { TalismanItem } from '../../../types/item';

import icon from '../../../assets/item/talisman/cloudTalisman.png';
import { clouds } from '../../techniques/cloud/cloud';

export const cloudTalismanI: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: clouds,
      buffStacks: {
        value: 3,
        stat: undefined,
      },
    },
  ],
  name: 'Cloud Talisman (I)',
  description: 'A talisman crackling with the power to summon a storm on demand.',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'bodyForging',
};

export const cloudTalismanII: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: clouds,
      buffStacks: {
        value: 5,
        stat: undefined,
      },
    },
  ],
  name: 'Cloud Talisman (II)',
  description: 'A talisman crackling with the power to summon a storm on demand.',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'meridianOpening',
};

export const basicCloudTalismanIII: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: clouds,
      buffStacks: {
        value: 6,
        stat: undefined,
      },
    },
  ],
  name: 'Cloud Talisman (III)',
  description: 'A talisman crackling with the power to summon a storm on demand.',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'qiCondensation',
};

export const basicCloudTalismanIV: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: clouds,
      buffStacks: {
        value: 8,
        stat: undefined,
      },
    },
  ],
  name: 'Cloud Talisman (IV)',
  description: 'A talisman crackling with the power to summon a storm on demand.',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'coreFormation',
};

export const basicCloudTalismanV: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: clouds,
      buffStacks: {
        value: 12,
        stat: undefined,
      },
    },
  ],
  name: 'Cloud Talisman (V)',
  description: 'A talisman crackling with the power to summon a storm on demand.',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'pillarCreation',
};

export const greaterCloudTalismanIII: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: {
        name: 'Greater Cloud Talisman (III)',
        icon: icon,
        canStack: true,
        stats: undefined,
        onRoundStartEffects: [
          {
            kind: 'buffSelf',
            buff: clouds,
            amount: {
              value: 3,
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
  name: 'Greater Cloud Talisman (III)',
  description: 'A talisman crackling with the power to summon a storm on demand.',
  icon: icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'qiCondensation',
};

export const greaterCloudTalismanPlusIII: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: {
        name: 'Greater Cloud Talisman+ (III)',
        icon: icon,
        canStack: true,
        stats: undefined,
        onRoundStartEffects: [
          {
            kind: 'buffSelf',
            buff: clouds,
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
  name: 'Greater Cloud Talisman+ (III)',
  description: 'A talisman crackling with the power to summon a storm on demand.',
  icon: icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'qiCondensation',
};

export const greaterCloudTalismanIV: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: {
        name: 'Greater Cloud Talisman (IV)',
        icon: icon,
        canStack: true,
        stats: undefined,
        onRoundStartEffects: [
          {
            kind: 'buffSelf',
            buff: clouds,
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
        value: 3,
        stat: undefined,
      },
    },
  ],
  name: 'Greater Cloud Talisman (IV)',
  description: 'A talisman crackling with the power to summon a storm on demand.',
  icon: icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'coreFormation',
};

export const greaterCloudTalismanPlusIV: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: {
        name: 'Greater Cloud Talisman+ (IV)',
        icon: icon,
        canStack: true,
        stats: undefined,
        onRoundStartEffects: [
          {
            kind: 'buffSelf',
            buff: clouds,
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
        value: 3,
        stat: undefined,
      },
    },
  ],
  name: 'Greater Cloud Talisman+ (IV)',
  description: 'A talisman crackling with the power to summon a storm on demand.',
  icon: icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'coreFormation',
};

export const greaterCloudTalismanV: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: {
        name: 'Greater Cloud Talisman (V)',
        icon: icon,
        canStack: true,
        stats: undefined,
        onRoundStartEffects: [
          {
            kind: 'buffSelf',
            buff: clouds,
            amount: {
              value: 8,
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
  name: 'Greater Cloud Talisman (V)',
  description: 'A talisman crackling with the power to summon a storm on demand.',
  icon: icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'pillarCreation',
};

export const cloudTalismans = [
  cloudTalismanI,
  cloudTalismanII,
  basicCloudTalismanIII,
  basicCloudTalismanIV,
  basicCloudTalismanV,
  greaterCloudTalismanIII,
  greaterCloudTalismanPlusIII,
  greaterCloudTalismanIV,
  greaterCloudTalismanPlusIV,
  greaterCloudTalismanV,
];
