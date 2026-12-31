import { getFlatHealth } from '../../../util/battleLengthToTTK';
import { harmonyStacksStep, harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';
import { ClothingItem } from '../../../types/item';

import { getClothingDefense } from '../../../util/entityUtils';
import { getClothingCharisma } from '../../../util/getClothingCharisma';
import { bloodCorruption } from '../../techniques/blood/blood';
import { flow } from '../../techniques/fist/flow';

import icon from '../../../assets/item/clothing/crimsonKnuckleWraps.png';
import { bloodfistWraps, bloodfistWrapsPlus, bloodfistWrapsS } from './bloodfistWraps';

export const crimsonKnuckleWraps: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('coreFormation', 0.9),
  stats: {
    defense: getClothingDefense('coreFormation', 0.5),
    maxbarrier: Math.floor(getFlatHealth('coreFormation', 'Early') * 0.12),
    barrierMitigation: 5,
    fistBoost: 15,
    bloodBoost: 15,
  },
  buffs: [
    {
      buff: {
        name: 'Crimson Knuckle Wraps',
        icon,
        canStack: false,
        stats: undefined,
        tooltip: `Each time you use a <name>Fist</name> technique, gain <num>1</num> stack of <name>${bloodCorruption.name}</name>. At the beginning of the round, gain <num>1</num> stack of <name>${flow.name}</name> for each stack of <name>${bloodCorruption.name}</name> you have.`,
        onRoundStartEffects: [
          {
            kind: 'buffSelf',
            buff: flow,
            amount: {
              value: 1,
              stat: undefined,
              scaling: bloodCorruption.name,
            },
          },
        ],
        triggeredBuffEffects: [
          {
            trigger: 'use.fist',
            effects: [
              {
                kind: 'buffSelf',
                buff: bloodCorruption,
                amount: {
                  value: 1,
                  stat: undefined,
                },
              },
            ],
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
  name: 'Crimson Knuckle Wraps',
  description:
    'Born from a profane melding of Crimsontide crystals, this set of protective arm wraps turns the wearers very life force into a weapon. Though the great deeds performed by its ancient wielders are legendary, their tales always climaxed in the same way. Overconfidence, corruption, and death.',
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'coreFormation',
};

export const crimsonKnuckleWrapsPlus: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('coreFormation', 1),
  stats: {
    defense: getClothingDefense('coreFormation', 0.5),
    maxbarrier: Math.floor(getFlatHealth('coreFormation', 'Early') * 0.16),
    barrierMitigation: 7,
    fistBoost: 20,
    bloodBoost: 20,
  },
  buffs: [
    {
      buff: {
        name: 'Crimson Knuckle Wraps+',
        icon,
        canStack: false,
        stats: undefined,
        tooltip: `Each time you use a <name>Fist</name> technique, gain <num>1</num> stack of <name>${bloodCorruption.name}</name>. At the beginning of the round, gain <num>1</num> stack of <name>${flow.name}</name> for each stack of <name>${bloodCorruption.name}</name> you have.`,
        onRoundStartEffects: [
          {
            kind: 'buffSelf',
            buff: flow,
            amount: {
              value: 1,
              stat: undefined,
              scaling: bloodCorruption.name,
            },
          },
        ],
        triggeredBuffEffects: [
          {
            trigger: 'use.fist',
            effects: [
              {
                kind: 'buffSelf',
                buff: bloodCorruption,
                amount: {
                  value: 1,
                  stat: undefined,
                },
              },
            ],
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
  name: 'Crimson Knuckle Wraps+',
  description:
    'Born from a profane melding of Crimsontide crystals, this set of protective arm wraps turns the wearers very life force into a weapon. Though the great deeds performed by its ancient wielders are legendary, their tales always climaxed in the same way. Overconfidence, corruption, and death.',
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'coreFormation',
};

export const crimsonKnuckleWrapsS: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('coreFormation', 1.1),
  stats: {
    defense: getClothingDefense('coreFormation', 0.5),
    maxbarrier: Math.floor(getFlatHealth('coreFormation', 'Early') * 0.19),
    barrierMitigation: 10,
    fistBoost: 25,
    bloodBoost: 25,
  },
  buffs: [
    {
      buff: {
        name: 'Crimson Knuckle Wraps S',
        icon,
        canStack: false,
        stats: undefined,
        tooltip: `Each time you use a <name>Fist</name> technique, gain {triggered.[0].buffSelf.amount} of <name>${bloodCorruption.name}</name>. At the beginning of the round, gain {roundStart.buffSelf.amount} of <name>${flow.name}</name> for each stack of <name>${bloodCorruption.name}</name> you have.`,
        onRoundStartEffects: [
          {
            kind: 'buffSelf',
            buff: flow,
            amount: {
              value: 2,
              stat: undefined,
              scaling: bloodCorruption.name,
              upgradeKey: 'flowStacks',
            },
          },
        ],
        triggeredBuffEffects: [
          {
            trigger: 'use.fist',
            effects: [
              {
                kind: 'buffSelf',
                buff: bloodCorruption,
                amount: {
                  value: 1,
                  stat: undefined,
                  upgradeKey: 'corruptStacks',
                },
              },
            ],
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
  name: 'Crimson Knuckle Wraps S',
  description:
    'Born from a profane melding of Crimsontide crystals, this set of protective arm wraps turns the wearers very life force into a weapon. Though the great deeds performed by its ancient wielders are legendary, their tales always climaxed in the same way. Overconfidence, corruption, and death.',
  icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'coreFormation',
  upgradeHarmonies: {
    forge: harmonyStacksStep('flowStacks', flow.name, 8, {
        tooltip: `Increase <name>${flow.name}</name> gained per <name>${bloodCorruption.name}</name> by <num>{change}</num>`,
      }),
    inscription: harmonyStacksStep('corruptStacks', bloodCorruption.name, 13, {
        tooltip: `Increase <name>${bloodCorruption.name}</name> gained each <name>Fist</name> technique used by <num>{change}</num>`,
      }),
    alchemical: harmonyStatUpgrade('stats_bloodBoost', 'Blood Boost'),
    resonance: harmonyStatUpgrade('stats_fistBoost', 'Fist Boost'),
    eccentricDecree: harmonyStatUpgrade('stats_barrierMitigation', 'Barrier Effectiveness'),
    enhancingEcho: harmonyStatUpgrade('stats_maxbarrier', 'Max Barrier'),
  },
};

export const crimsonKnuckleWrapsUV: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('pillarCreation', 1.1),
  stats: {
    defense: getClothingDefense('pillarCreation', 0.5),
    maxbarrier: Math.floor(getFlatHealth('pillarCreation', 'Early') * 0.19),
    barrierMitigation: 10,
    fistBoost: 25,
    bloodBoost: 25,
  },
  buffs: [
    {
      buff: {
        name: 'Crimson Knuckle Wraps U (V)',
        icon,
        canStack: false,
        stats: undefined,
        tooltip: `Each time you use a <name>Fist</name> technique, gain {triggered.[0].buffSelf.amount} of <name>${bloodCorruption.name}</name>. At the beginning of the round, gain {roundStart.buffSelf.amount} of <name>${flow.name}</name> for each stack of <name>${bloodCorruption.name}</name> you have.`,
        onRoundStartEffects: [
          {
            kind: 'buffSelf',
            buff: flow,
            amount: {
              value: 2,
              stat: undefined,
              scaling: bloodCorruption.name,
              upgradeKey: 'flowStacks',
            },
          },
        ],
        triggeredBuffEffects: [
          {
            trigger: 'use.fist',
            effects: [
              {
                kind: 'buffSelf',
                buff: bloodCorruption,
                amount: {
                  value: 1,
                  stat: undefined,
                  upgradeKey: 'corruptStacks',
                },
              },
            ],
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
  name: 'Crimson Knuckle Wraps U (V)',
  description:
    'Born from a profane melding of Crimsontide crystals, this set of protective arm wraps turns the wearers very life force into a weapon. Though the great deeds performed by its ancient wielders are legendary, their tales always climaxed in the same way. Overconfidence, corruption, and death.',
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'pillarCreation',
  upgradedFrom: crimsonKnuckleWrapsS,
  upgradeHarmonies: crimsonKnuckleWrapsS.upgradeHarmonies,
};

export const crimsonKnuckleWrapss = [
  crimsonKnuckleWraps,
  crimsonKnuckleWrapsPlus,
  crimsonKnuckleWrapsS,
  crimsonKnuckleWrapsUV,
  bloodfistWraps,
  bloodfistWrapsPlus,
  bloodfistWrapsS,
];
