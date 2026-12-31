import { TalismanItem } from '../../../types';
import { deadlyFocus } from '../../techniques/fist/deadlyFocus';
import { flow } from '../../techniques/fist/flow';
import { harmonyStatStep } from '../../../util/harmonyUpgradeHelpers';

import icon from '../../../assets/item/talisman/wingedStepTalisman.png';

export const wingedStepTalisman: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: {
        name: 'Winged Step Talisman',
        icon,
        canStack: false,
        stats: undefined,
        tooltip:
          'At the end of each round, consume <num>1</num> stack of <name>Deadly Focus</name> to gain {buffSelf.amount} of <name>Flow</name>.',
        onRoundEffects: [
          {
            kind: 'consumeSelf',
            condition: {
              kind: 'buff',
              buff: deadlyFocus,
              mode: 'more',
              count: 1,
            },
            amount: {
              value: 1,
              stat: undefined,
            },
            buff: deadlyFocus,
          },
          {
            kind: 'buffSelf',
            condition: {
              kind: 'buff',
              buff: deadlyFocus,
              mode: 'more',
              count: 1,
            },
            amount: {
              value: 5,
              stat: undefined,
            },
            buff: flow,
          },
        ],
        stacks: 1,
      },
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  name: 'Winged Step Talisman',
  description:
    'Once it is said that this design was used by Ying Meihua to train the stronger of her disciples, to guide them in the footsteps that she observed in the great Golden Tiger. Its use, however, requires intense focus from the wielder, lest its bearer find themselves planted flat on their face.',
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'pillarCreation',
};

export const wingedStepTalismanPlus: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: {
        name: 'Winged Step Talisman+',
        icon,
        canStack: false,
        stats: undefined,
        tooltip:
          'At the end of each round, consume <num>1</num> stack of <name>Deadly Focus</name> to gain {buffSelf.amount} of <name>Flow</name>.',
        onRoundEffects: [
          {
            kind: 'consumeSelf',
            condition: {
              kind: 'buff',
              buff: deadlyFocus,
              mode: 'more',
              count: 1,
            },
            amount: {
              value: 1,
              stat: undefined,
            },
            buff: deadlyFocus,
          },
          {
            kind: 'buffSelf',
            condition: {
              kind: 'buff',
              buff: deadlyFocus,
              mode: 'more',
              count: 1,
            },
            amount: {
              value: 8,
              stat: undefined,
            },
            buff: flow,
          },
        ],
        stacks: 1,
      },
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  name: 'Winged Step Talisman+',
  description:
    'Once it is said that this design was used by Ying Meihua to train the stronger of her disciples, to guide them in the footsteps that she observed in the great Golden Tiger. Its use, however, requires intense focus from the wielder, lest its bearer find themselves planted flat on their face.',
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'pillarCreation',
};

export const wingedStepTalismanS: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: {
        name: 'Winged Step Talisman S',
        icon,
        canStack: false,
        stats: undefined,
        tooltip:
          'At the end of each round, consume <num>1</num> stack of <name>Deadly Focus</name> to gain {buffSelf.amount} of <name>Flow</name>.',
        onRoundEffects: [
          {
            kind: 'consumeSelf',
            condition: {
              kind: 'buff',
              buff: deadlyFocus,
              mode: 'more',
              count: 1,
            },
            amount: {
              value: 1,
              stat: undefined,
            },
            buff: deadlyFocus,
          },
          {
            kind: 'buffSelf',
            condition: {
              kind: 'buff',
              buff: deadlyFocus,
              mode: 'more',
              count: 1,
            },
            amount: {
              value: 10,
              stat: undefined,
              upgradeKey: 'flowGain',
            },
            buff: flow,
          },
        ],
        stacks: 1,
      },
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  name: 'Winged Step Talisman S',
  description:
    'Once it is said that this design was used by Ying Meihua to train the stronger of her disciples, to guide them in the footsteps that she observed in the great Golden Tiger. Its use, however, requires intense focus from the wielder, lest its bearer find themselves planted flat on their face.',
  icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'pillarCreation',
  upgradeHarmonies: {
    forge: harmonyStatStep('flowGain', 'Flow', 4, {
        step: 1,
        tooltip: 'Increase <name>Flow</name> gained each round by <num>{change}</num>',
      }),
  },
};

export const wingedStepTalismanUVI: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: {
        name: 'Winged Step Talisman U (VI)',
        icon,
        canStack: false,
        stats: undefined,
        tooltip:
          'At the end of each round, consume <num>1</num> stack of <name>Deadly Focus</name> to gain {buffSelf.amount} of <name>Flow</name>.',
        onRoundEffects: [
          {
            kind: 'consumeSelf',
            condition: {
              kind: 'buff',
              buff: deadlyFocus,
              mode: 'more',
              count: 1,
            },
            amount: {
              value: 1,
              stat: undefined,
            },
            buff: deadlyFocus,
          },
          {
            kind: 'buffSelf',
            condition: {
              kind: 'buff',
              buff: deadlyFocus,
              mode: 'more',
              count: 1,
            },
            amount: {
              value: 13,
              stat: undefined,
              upgradeKey: 'flowGain',
            },
            buff: flow,
          },
        ],
        stacks: 1,
      },
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  name: 'Winged Step Talisman U (VI)',
  description:
    'Once it is said that this design was used by Ying Meihua to train the stronger of her disciples, to guide them in the footsteps that she observed in the great Golden Tiger. Its use, however, requires intense focus from the wielder, lest its bearer find themselves planted flat on their face.',
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'lifeFlourishing',
  upgradedFrom: wingedStepTalismanS,
  upgradeHarmonies: wingedStepTalismanS.upgradeHarmonies,
};

export const wingedStepTalismans = [
  wingedStepTalisman,
  wingedStepTalismanPlus,
  wingedStepTalismanS,
  wingedStepTalismanUVI,
];
