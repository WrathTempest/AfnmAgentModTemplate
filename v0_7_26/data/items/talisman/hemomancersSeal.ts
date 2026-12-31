import { TalismanItem } from '../../../types/item';
import { harmonyStacksStep } from '../../../util/harmonyUpgradeHelpers';
import { bloodReinforcement } from '../../techniques/blood/blood';

import icon from '../../../assets/item/talisman/hemomancersSeal.png';
import { bloodreignSeal, bloodreignSealPlus, bloodreignSealS } from './bloodreignSeal';

export const hemomancersSeal: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: {
        name: "Hemomancer's Seal",
        icon,
        canStack: false,
        stats: undefined,
        onRoundStartEffects: [
          {
            kind: 'buffSelf',
            buff: bloodReinforcement,
            amount: {
              value: 4,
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
  name: "Hemomancer's Seal",
  description:
    'Forged from the blood-absorbing crystals of the Crimsontide Sovereign, this talisman bolsters the wielders resistance to the ravages of corruption, allowing them to push to even greater heights of power without fear of losing themselves to the darkness.',
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'coreFormation',
};

export const hemomancersSealPlus: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: {
        name: "Hemomancer's Seal+",
        icon,
        canStack: false,
        stats: undefined,
        onRoundStartEffects: [
          {
            kind: 'buffSelf',
            buff: bloodReinforcement,
            amount: {
              value: 5,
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
  name: "Hemomancer's Seal+",
  description:
    'Forged from the blood-absorbing crystals of the Crimsontide Sovereign, this talisman bolsters the wielders resistance to the ravages of corruption, allowing them to push to even greater heights of power without fear of losing themselves to the darkness.',
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'coreFormation',
};

export const hemomancersSealS: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: {
        name: "Hemomancer's Seal S",
        icon,
        canStack: false,
        stats: undefined,
        onRoundStartEffects: [
          {
            kind: 'buffSelf',
            buff: bloodReinforcement,
            amount: {
              value: 6,
              stat: undefined,
              upgradeKey: 'stacks',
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
  name: "Hemomancer's Seal S",
  description:
    'Forged from the blood-absorbing crystals of the Crimsontide Sovereign, this talisman bolsters the wielders resistance to the ravages of corruption, allowing them to push to even greater heights of power without fear of losing themselves to the darkness.',
  icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'coreFormation',
  upgradeHarmonies: {
    alchemical: harmonyStacksStep('stacks', bloodReinforcement.name, 6, {
        step: 2,
        tooltip: 'Increase the stacks of <name>{buff}</name> gained by <num>2</num>',
      }),
  },
};

export const hemomancersSealUV: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: {
        name: "Hemomancer's Seal U (V)",
        icon,
        canStack: false,
        stats: undefined,
        onRoundStartEffects: [
          {
            kind: 'buffSelf',
            buff: bloodReinforcement,
            amount: {
              value: 7,
              stat: undefined,
              upgradeKey: 'stacks',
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
  name: "Hemomancer's Seal U (V)",
  description:
    'Forged from the blood-absorbing crystals of the Crimsontide Sovereign, this talisman bolsters the wielders resistance to the ravages of corruption, allowing them to push to even greater heights of power without fear of losing themselves to the darkness.',
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'pillarCreation',
  upgradedFrom: hemomancersSealS,
  upgradeHarmonies: hemomancersSealS.upgradeHarmonies,
};

export const hemomancersSeals = [
  hemomancersSeal,
  hemomancersSealPlus,
  hemomancersSealS,
  hemomancersSealUV,
  bloodreignSeal,
  bloodreignSealPlus,
  bloodreignSealS,
];
