import { TalismanItem } from '../../../types/item';

import icon from '../../../assets/item/talisman/metalShardTalisman.png';
import { metalShard } from '../../techniques/weapon/weapon';

export const metalShardTalismanI: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: metalShard,
      buffStacks: {
        value: 4,
        stat: undefined,
      },
    },
  ],
  name: 'Metal Shard Talisman (I)',
  description: 'A talisman that forges metal shards, for use with Weapon techniques.',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'bodyForging',
};

export const metalShardTalismanII: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: metalShard,
      buffStacks: {
        value: 6,
        stat: undefined,
      },
    },
  ],
  name: 'Metal Shard Talisman (II)',
  description: 'A talisman that forges metal shards, for use with Weapon techniques.',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'meridianOpening',
};

export const metalShardTalismanIII: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: metalShard,
      buffStacks: {
        value: 7,
        stat: undefined,
      },
    },
  ],
  name: 'Metal Shard Talisman (III)',
  description: 'A talisman that forges metal shards, for use with Weapon techniques.',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'qiCondensation',
};

export const metalShardTalismanIV: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: metalShard,
      buffStacks: {
        value: 8,
        stat: undefined,
      },
    },
  ],
  name: 'Metal Shard Talisman (IV)',
  description: 'A talisman that forges metal shards, for use with Weapon techniques.',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'coreFormation',
};

export const metalShardTalismanV: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: metalShard,
      buffStacks: {
        value: 9,
        stat: undefined,
      },
    },
  ],
  name: 'Metal Shard Talisman (V)',
  description: 'A talisman that forges metal shards, for use with Weapon techniques.',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'pillarCreation',
};

export const lingeringShardTalismanIII: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: {
        name: 'Lingering Shard Talisman (III)',
        icon: icon,
        canStack: true,
        stats: undefined,
        beforeTechniqueEffects: [
          {
            kind: 'buffSelf',
            buff: metalShard,
            amount: {
              value: 2,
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
  name: 'Lingering Shard Talisman (III)',
  description:
    'A talisman that slowly and steadily forges metal shards, for use with Weapon techniques.',
  icon: icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'qiCondensation',
};

export const lingeringShardTalismanPlusIII: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: {
        name: 'Lingering Shard Talisman+ (III)',
        icon: icon,
        canStack: true,
        stats: undefined,
        beforeTechniqueEffects: [
          {
            kind: 'buffSelf',
            buff: metalShard,
            amount: {
              value: 2,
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
        value: 7,
        stat: undefined,
      },
    },
  ],
  name: 'Lingering Shard Talisman+ (III)',
  description:
    'A talisman that slowly and steadily forges metal shards, for use with Weapon techniques.',
  icon: icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'qiCondensation',
};

export const lingeringShardTalismanIV: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: {
        name: 'Lingering Shard Talisman (IV)',
        icon: icon,
        canStack: true,
        stats: undefined,
        beforeTechniqueEffects: [
          {
            kind: 'buffSelf',
            buff: metalShard,
            amount: {
              value: 2,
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
        value: 6,
        stat: undefined,
      },
    },
  ],
  name: 'Lingering Shard Talisman (IV)',
  description:
    'A talisman that slowly and steadily forges metal shards, for use with Weapon techniques.',
  icon: icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'coreFormation',
};

export const lingeringShardTalismanPlusIV: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: {
        name: 'Lingering Shard Talisman+ (IV)',
        icon: icon,
        canStack: true,
        stats: undefined,
        beforeTechniqueEffects: [
          {
            kind: 'buffSelf',
            buff: metalShard,
            amount: {
              value: 2,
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
        value: 8,
        stat: undefined,
      },
    },
  ],
  name: 'Lingering Shard Talisman+ (IV)',
  description:
    'A talisman that slowly and steadily forges metal shards, for use with Weapon techniques.',
  icon: icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'coreFormation',
};

export const lingeringShardTalismanV: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: {
        name: 'Lingering Shard Talisman (V)',
        icon: icon,
        canStack: true,
        stats: undefined,
        beforeTechniqueEffects: [
          {
            kind: 'buffSelf',
            buff: metalShard,
            amount: {
              value: 2,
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
        value: 7,
        stat: undefined,
      },
    },
  ],
  name: 'Lingering Shard Talisman (V)',
  description:
    'A talisman that slowly and steadily forges metal shards, for use with Weapon techniques.',
  icon: icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'pillarCreation',
};

export const metalShardTalismans = [
  metalShardTalismanI,
  metalShardTalismanII,
  metalShardTalismanIII,
  metalShardTalismanIV,
  metalShardTalismanV,
  lingeringShardTalismanIII,
  lingeringShardTalismanPlusIII,
  lingeringShardTalismanIV,
  lingeringShardTalismanPlusIV,
  lingeringShardTalismanV,
];
