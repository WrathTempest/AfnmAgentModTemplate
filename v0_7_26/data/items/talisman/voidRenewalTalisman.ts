import { TalismanItem } from '../../../types';
import { harmonyStatStep } from '../../../util/harmonyUpgradeHelpers';

import icon from '../../../assets/item/talisman/voidRenewalTalisman.png';

export const voidRenewalTalisman: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: {
        name: 'Void Renewal Talisman',
        icon,
        canStack: false,
        stats: undefined,
        tooltip:
          'At the start of each round, gain <num>25</num> toxicity to add <num>1</num> stack to every <name>Pill</name> buff currently on you.',
        onRoundStartEffects: [
          {
            kind: 'modifyBuffGroup',
            condition: {
              kind: 'condition',
              condition: 'toxicity+25<=maxtoxicity',
            },
            group: 'Pill',
            amount: {
              value: 1,
              stat: undefined,
            },
          },
          {
            kind: 'cleanseToxicity',
            condition: {
              kind: 'condition',
              condition: 'toxicity+25<=maxtoxicity',
            },
            amount: {
              value: -25,
              stat: undefined,
            },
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
  name: 'Void Renewal Talisman',
  description:
    'It is often considered strange how items crafted from higher realm materials seem to be able to bend the rules of reality. This talisman is no exception, the void seed at its heart twisting time to turn it back in specific and limited ways, to allow a cultivator to seem to re-imbibe a pill over and over again.',
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'pillarCreation',
};

export const voidRenewalTalismanPlus: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: {
        name: 'Void Renewal Talisman+',
        icon,
        canStack: false,
        stats: undefined,
        tooltip:
          'At the start of each round, gain <num>20</num> toxicity to add <num>1</num> stack to every <name>Pill</name> buff currently on you.',
        onRoundStartEffects: [
          {
            kind: 'modifyBuffGroup',
            condition: {
              kind: 'condition',
              condition: 'toxicity+20<=maxtoxicity',
            },
            group: 'Pill',
            amount: {
              value: 1,
              stat: undefined,
            },
          },
          {
            kind: 'cleanseToxicity',
            condition: {
              kind: 'condition',
              condition: 'toxicity+20<=maxtoxicity',
            },
            amount: {
              value: -20,
              stat: undefined,
            },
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
  name: 'Void Renewal Talisman+',
  description:
    'It is often considered strange how items crafted from higher realm materials seem to be able to bend the rules of reality. This talisman is no exception, the void seed at its heart twisting time to turn it back in specific and limited ways, to allow a cultivator to seem to re-imbibe a pill over and over again.',
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'pillarCreation',
};

export const voidRenewalTalismanS: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: {
        name: 'Void Renewal Talisman S',
        icon,
        canStack: false,
        stats: undefined,
        tooltip:
          'At the start of each round, gain {[1].amount} toxicity to add {[0].amount} stack to every <name>Pill</name> buff currently on you.',
        onRoundStartEffects: [
          {
            kind: 'modifyBuffGroup',
            condition: {
              kind: 'condition',
              condition: 'toxicity+15<=maxtoxicity',
            },
            group: 'Pill',
            amount: {
              value: 1,
              stat: undefined,
            },
          },
          {
            kind: 'cleanseToxicity',
            condition: {
              kind: 'condition',
              condition: 'toxicity+15<=maxtoxicity',
            },
            amount: {
              value: -15,
              stat: undefined,
              upgradeKey: 'toxicityCost',
            },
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
  name: 'Void Renewal Talisman S',
  description:
    'It is often considered strange how items crafted from higher realm materials seem to be able to bend the rules of reality. This talisman is no exception, the void seed at its heart twisting time to turn it back in specific and limited ways, to allow a cultivator to seem to re-imbibe a pill over and over again.',
  icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'pillarCreation',
  upgradeHarmonies: {
    eccentricDecree: harmonyStatStep('toxicityCost', 'Toxicity', 4, {
        step: 1,
        tooltip: 'Reduce toxicity gained by <num>{change}</num>',
      }),
  },
};

export const voidRenewalTalismanUVI: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: {
        name: 'Void Renewal Talisman U (VI)',
        icon,
        canStack: false,
        stats: undefined,
        tooltip:
          'At the start of each round, gain {[1].amount} toxicity to add {[0].amount} stack to every <name>Pill</name> buff currently on you.',
        onRoundStartEffects: [
          {
            kind: 'modifyBuffGroup',
            condition: {
              kind: 'condition',
              condition: 'toxicity+10<=maxtoxicity',
            },
            group: 'Pill',
            amount: {
              value: 1,
              stat: undefined,
            },
          },
          {
            kind: 'cleanseToxicity',
            condition: {
              kind: 'condition',
              condition: 'toxicity+10<=maxtoxicity',
            },
            amount: {
              value: -10,
              stat: undefined,
              upgradeKey: 'toxicityCost',
            },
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
  name: 'Void Renewal Talisman U (VI)',
  description:
    'It is often considered strange how items crafted from higher realm materials seem to be able to bend the rules of reality. This talisman is no exception, the void seed at its heart twisting time to turn it back in specific and limited ways, to allow a cultivator to seem to re-imbibe a pill over and over again.',
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'lifeFlourishing',
  upgradedFrom: voidRenewalTalismanS,
  upgradeHarmonies: voidRenewalTalismanS.upgradeHarmonies,
};

export const voidRenewalTalismans = [
  voidRenewalTalisman,
  voidRenewalTalismanPlus,
  voidRenewalTalismanS,
  voidRenewalTalismanUVI,
];
