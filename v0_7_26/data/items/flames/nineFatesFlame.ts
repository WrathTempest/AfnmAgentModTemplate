import { FlameItem } from '../../../types';
import { getCraftingEquipmentStats } from '../../../util/bonusPoolPerRealm';
import iconAsset from '../../../assets/item/flame/NineFatesFlameII.png';

export const nineFatesFlameII: FlameItem = {
  kind: 'flame',
  stats: getCraftingEquipmentStats(
    'meridianOpening',
    'Late',
    {
      pool: 0.4,
      control: 0.4,
      intensity: 0.4,
    },
    'flame',
  ),
  buffs: [
    {
      buff: {
        name: 'Nine Fates Flame (II)',
        icon: iconAsset,
        canStack: false,
        stats: undefined,
        effects: [],
        stacks: 0,
        displayLocation: 'none',
        tooltip:
          "Each time you fail to use an action, gain <num>1</num> stack of <name>Fate's Favor</name>.",
        triggeredEffects: [
          {
            trigger: 'actionFailed',
            effects: [
              {
                kind: 'createBuff',
                buff: {
                  name: "Fate's Favor",
                  icon: iconAsset,
                  canStack: true,
                  stats: {
                    successChanceBonus: {
                      value: 0.03,
                      stat: undefined,
                      scaling: 'stacks',
                    },
                  },
                  effects: [],
                  stacks: 1,
                  displayLocation: 'avatar',
                },
                stacks: { value: 1, stat: undefined },
              },
            ],
          },
        ],
      },
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  name: 'Nine Fates Flame (II)',
  description:
    'Pulled from the mother flame at the heart of the Nine Mountain sect, and able to bend chance to the will of the wielder. It is said the flame is one of the oldest in the world, and burst to life at the very moment of the ascension of the progenitor of blossom. Many lesser flames have been pulled from its core over the eons since, and yet it still blazes with an unquenchable vigour.',
  icon: iconAsset,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'meridianOpening',
  valueTier: 0,
};

export const nineFatesFlameIII: FlameItem = {
  kind: 'flame',
  stats: getCraftingEquipmentStats(
    'qiCondensation',
    'Late',
    {
      pool: 0.4,
      control: 0.4,
      intensity: 0.4,
    },
    'flame',
  ),
  buffs: [
    {
      buff: {
        name: 'Nine Fates Flame (III)',
        icon: iconAsset,
        canStack: false,
        stats: undefined,
        effects: [],
        stacks: 0,
        displayLocation: 'none',
        tooltip:
          "Each time you fail to use an action, gain <num>1</num> stack of <name>Fate's Favor</name>.",
        triggeredEffects: [
          {
            trigger: 'actionFailed',
            effects: [
              {
                kind: 'createBuff',
                buff: {
                  name: "Fate's Favor",
                  icon: iconAsset,
                  canStack: true,
                  stats: {
                    successChanceBonus: {
                      value: 0.05,
                      stat: undefined,
                      scaling: 'stacks',
                    },
                  },
                  effects: [],
                  stacks: 1,
                  displayLocation: 'avatar',
                },
                stacks: { value: 1, stat: undefined },
              },
            ],
          },
        ],
      },
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  name: 'Nine Fates Flame (III)',
  description:
    'Pulled from the mother flame at the heart of the Nine Mountain sect, and able to bend chance to the will of the wielder. It is said the flame is one of the oldest in the world, and burst to life at the very moment of the ascension of the progenitor of blossom. Many lesser flames have been pulled from its core over the eons since, and yet it still blazes with an unquenchable vigour.',
  icon: iconAsset,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'qiCondensation',
  valueTier: 0,
  upgradedFrom: nineFatesFlameII,
};

export const nineFatesFlameIV: FlameItem = {
  kind: 'flame',
  stats: getCraftingEquipmentStats(
    'coreFormation',
    'Late',
    {
      pool: 0.4,
      control: 0.4,
      intensity: 0.4,
    },
    'flame',
  ),
  buffs: [
    {
      buff: {
        name: 'Nine Fates Flame (IV)',
        icon: iconAsset,
        canStack: false,
        stats: {
          critchance: {
            value: 1,
            stat: undefined,
            eqn: 'max(0, successChanceBonus * 100 - 100)',
          },
        },
        statsTooltip:
          'Crit Chance: <num>+1%</num> per <name>Success Chance Bonus</name> over <num>100%</num>',
        effects: [],
        stacks: 0,
        displayLocation: 'none',
        tooltip:
          "Each time you fail to use an action, gain <num>1</num> stack of <name>Fate's Favor</name>.",
        triggeredEffects: [
          {
            trigger: 'actionFailed',
            effects: [
              {
                kind: 'createBuff',
                buff: {
                  name: "Fate's Favor",
                  icon: iconAsset,
                  canStack: true,
                  stats: {
                    successChanceBonus: {
                      value: 0.05,
                      stat: undefined,
                      scaling: 'stacks',
                    },
                  },
                  effects: [],
                  stacks: 1,
                  displayLocation: 'avatar',
                },
                stacks: { value: 1, stat: undefined },
              },
            ],
          },
        ],
      },
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  name: 'Nine Fates Flame (IV)',
  description:
    'Pulled from the mother flame at the heart of the Nine Mountain sect, and able to bend chance to the will of the wielder. It is said the flame is one of the oldest in the world, and burst to life at the very moment of the ascension of the progenitor of blossom. Many lesser flames have been pulled from its core over the eons since, and yet it still blazes with an unquenchable vigour.',
  icon: iconAsset,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'coreFormation',
  valueTier: 0,
  upgradedFrom: nineFatesFlameIII,
};

export const nineFatesFlameV: FlameItem = {
  kind: 'flame',
  stats: getCraftingEquipmentStats(
    'pillarCreation',
    'Late',
    {
      pool: 0.4,
      control: 0.4,
      intensity: 0.4,
    },
    'flame',
  ),
  buffs: [
    {
      buff: {
        name: 'Nine Fates Flame (V)',
        icon: iconAsset,
        canStack: false,
        stats: {
          critchance: {
            value: 1,
            stat: undefined,
            eqn: 'max(0, successChanceBonus * 100 - 100)',
          },
        },
        statsTooltip:
          'Crit Chance: <num>+1%</num> per <name>Success Chance Bonus</name> over <num>100%</num>',
        effects: [],
        stacks: 0,
        displayLocation: 'none',
        tooltip:
          "Each time you fail to use an action, gain <num>1</num> stack of <name>Fate's Favor</name>.<br/>Each time you crit, restore <num>3</num> qi pool.",
        triggeredEffects: [
          {
            trigger: 'actionFailed',
            effects: [
              {
                kind: 'createBuff',
                buff: {
                  name: "Fate's Favor",
                  icon: iconAsset,
                  canStack: true,
                  stats: {
                    successChanceBonus: {
                      value: 0.05,
                      stat: undefined,
                      scaling: 'stacks',
                    },
                  },
                  effects: [],
                  stacks: 1,
                  displayLocation: 'avatar',
                },
                stacks: { value: 1, stat: undefined },
              },
            ],
          },
          {
            trigger: 'crit',
            effects: [
              {
                kind: 'pool',
                amount: {
                  value: 3,
                  stat: undefined,
                },
              },
            ],
          },
        ],
      },
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  name: 'Nine Fates Flame (V)',
  description:
    'Pulled from the mother flame at the heart of the Nine Mountain sect, and able to bend chance to the will of the wielder. It is said the flame is one of the oldest in the world, and burst to life at the very moment of the ascension of the progenitor of blossom. Many lesser flames have been pulled from its core over the eons since, and yet it still blazes with an unquenchable vigour.',
  icon: iconAsset,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'pillarCreation',
  valueTier: 0,
  upgradedFrom: nineFatesFlameIV,
};

export const nineFatesFlameVI: FlameItem = {
  kind: 'flame',
  stats: getCraftingEquipmentStats(
    'lifeFlourishing',
    'Late',
    {
      pool: 0.4,
      control: 0.4,
      intensity: 0.4,
    },
    'flame',
  ),
  buffs: [
    {
      buff: {
        name: 'Nine Fates Flame (VI)',
        icon: iconAsset,
        canStack: false,
        stats: {
          critchance: {
            value: 1,
            stat: undefined,
            eqn: 'max(0, successChanceBonus * 100 - 100)',
          },
        },
        statsTooltip:
          'Crit Chance: <num>+1%</num> per <name>Success Chance Bonus</name> over <num>100%</num>',
        effects: [],
        stacks: 0,
        displayLocation: 'none',
        tooltip:
          "Each time you fail to use an action, gain <num>1</num> stack of <name>Fate's Favor</name>.<br/>Each time you crit, restore <num>3</num> qi pool and <num>1</num> stability.",
        triggeredEffects: [
          {
            trigger: 'actionFailed',
            effects: [
              {
                kind: 'createBuff',
                buff: {
                  name: "Fate's Favor",
                  icon: iconAsset,
                  canStack: true,
                  stats: {
                    successChanceBonus: {
                      value: 0.05,
                      stat: undefined,
                      scaling: 'stacks',
                    },
                  },
                  effects: [],
                  stacks: 1,
                  displayLocation: 'avatar',
                },
                stacks: { value: 1, stat: undefined },
              },
            ],
          },
          {
            trigger: 'crit',
            effects: [
              {
                kind: 'pool',
                amount: {
                  value: 3,
                  stat: undefined,
                },
              },
              {
                kind: 'stability',
                amount: {
                  value: 1,
                  stat: undefined,
                },
              },
            ],
          },
        ],
      },
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  name: 'Nine Fates Flame (VI)',
  description:
    'Pulled from the mother flame at the heart of the Nine Mountain sect, and able to bend chance to the will of the wielder. It is said the flame is one of the oldest in the world, and burst to life at the very moment of the ascension of the progenitor of blossom. Many lesser flames have been pulled from its core over the eons since, and yet it still blazes with an unquenchable vigour.',
  icon: iconAsset,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'lifeFlourishing',
  valueTier: 0,
  upgradedFrom: nineFatesFlameV,
};

export const nineFatesFlames = [
  nineFatesFlameII,
  nineFatesFlameIII,
  nineFatesFlameIV,
  nineFatesFlameV,
  nineFatesFlameVI,
];
