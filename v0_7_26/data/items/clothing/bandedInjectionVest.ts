import { getFlatHealth } from '../../../util/battleLengthToTTK';
import { ClothingItem, expectedPowerPerMuscle } from '../../../types';
import { harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';
import { getClothingDefense, getScaledStat } from '../../../util/entityUtils';
import { getClothingCharisma } from '../../../util/getClothingCharisma';

import icon from '../../../assets/item/clothing/bandedInjectionVest.png';
import { infusionVest, infusionVestPlus, infusionVestS } from './infusionVest';

export const bandedInjectionVestIII: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('qiCondensation', 1.5),
  stats: {
    defense: getClothingDefense('qiCondensation', 0.5),
    maxbarrier: Math.floor(getFlatHealth('qiCondensation', 'Early') * 0.2),
    maxtoxicity: 20,
  },
  buffs: [
    {
      buff: {
        name: 'Banded Injection Vest (III)',
        icon,
        canStack: false,
        stats: {
          defense: {
            value: getClothingDefense('qiCondensation', 1),
            stat: undefined,
            eqn: 'toxicity/maxtoxicity',
          },
          power: {
            value: getScaledStat('qiCondensation', 'Early', expectedPowerPerMuscle) * 0.6,
            stat: undefined,
            eqn: 'toxicity/maxtoxicity',
          },
        },
        stacks: 1,
      },
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  name: 'Banded Injection Vest (III)',
  description:
    'This vest is lined with a series of tubes that can be filled with various substances. It is said that the original design was created by the alchemist, Zhi Xing, who used it to inject himself with various substances to test their effects. Normally, these vests are used to inject healing and restorative substances, vastly increased the defensive capabilities of the wearer.',
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'qiCondensation',
};

export const bandedInjectionVestPlusIII: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('qiCondensation', 1.8),
  stats: {
    defense: getClothingDefense('qiCondensation', 0.6),
    maxbarrier: Math.floor(getFlatHealth('qiCondensation', 'Early') * 0.3),
    maxtoxicity: 25,
  },
  buffs: [
    {
      buff: {
        name: 'Banded Injection Vest+ (III)',
        icon,
        canStack: false,
        stats: {
          defense: {
            value: getClothingDefense('qiCondensation', 1.3),
            stat: undefined,
            eqn: 'toxicity/maxtoxicity',
          },
          power: {
            value: getScaledStat('qiCondensation', 'Early', expectedPowerPerMuscle) * 1.2,
            stat: undefined,
            eqn: 'toxicity/maxtoxicity',
          },
        },
        stacks: 1,
      },
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  name: 'Banded Injection Vest+ (III)',
  description:
    'This vest is lined with a series of tubes that can be filled with various substances. It is said that the original design was created by the alchemist, Zhi Xing, who used it to inject himself with various substances to test their effects. Normally, these vests are used to inject healing and restorative substances, vastly increased the defensive capabilities of the wearer.',
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'qiCondensation',
};

export const bandedInjectionVestIV: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('coreFormation', 1.5),
  stats: {
    defense: getClothingDefense('coreFormation', 0.5),
    maxbarrier: Math.floor(getFlatHealth('coreFormation', 'Early') * 0.2),
    maxtoxicity: 20,
  },
  buffs: [
    {
      buff: {
        name: 'Banded Injection Vest (IV)',
        icon,
        canStack: false,
        stats: {
          defense: {
            value: getClothingDefense('coreFormation', 1),
            stat: undefined,
            eqn: 'toxicity/maxtoxicity',
          },
          power: {
            value: getScaledStat('coreFormation', 'Early', expectedPowerPerMuscle) * 0.6,
            stat: undefined,
            eqn: 'toxicity/maxtoxicity',
          },
        },
        stacks: 1,
      },
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  name: 'Banded Injection Vest (IV)',
  description:
    'This vest is lined with a series of tubes that can be filled with various substances. It is said that the original design was created by the alchemist, Zhi Xing, who used it to inject himself with various substances to test their effects. Normally, these vests are used to inject healing and restorative substances, vastly increased the defensive capabilities of the wearer.',
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'coreFormation',
};

export const bandedInjectionVestPlusIV: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('coreFormation', 1.7),
  stats: {
    defense: getClothingDefense('coreFormation', 0.6),
    maxbarrier: Math.floor(getFlatHealth('coreFormation', 'Early') * 0.3),
    maxtoxicity: 25,
  },
  buffs: [
    {
      buff: {
        name: 'Banded Injection Vest+ (IV)',
        icon,
        canStack: false,
        stats: {
          defense: {
            value: getClothingDefense('coreFormation', 1.3),
            stat: undefined,
            eqn: 'toxicity/maxtoxicity',
          },
          power: {
            value: getScaledStat('coreFormation', 'Early', expectedPowerPerMuscle) * 1.2,
            stat: undefined,
            eqn: 'toxicity/maxtoxicity',
          },
        },
        stacks: 1,
      },
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  name: 'Banded Injection Vest+ (IV)',
  description:
    'This vest is lined with a series of tubes that can be filled with various substances. It is said that the original design was created by the alchemist, Zhi Xing, who used it to inject himself with various substances to test their effects. Normally, these vests are used to inject healing and restorative substances, vastly increased the defensive capabilities of the wearer.',
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'coreFormation',
};

export const bandedInjectionVestSIV: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('coreFormation', 1.9),
  stats: {
    defense: getClothingDefense('coreFormation', 0.7),
    maxbarrier: Math.floor(getFlatHealth('coreFormation', 'Early') * 0.4),
    maxtoxicity: 30,
  },
  buffs: [
    {
      buff: {
        name: 'Banded Injection Vest S (IV)',
        icon,
        canStack: false,
        stats: {
          defense: {
            value: getClothingDefense('coreFormation', 1.6),
            stat: undefined,
            eqn: 'toxicity/maxtoxicity',
            upgradeKey: 'defense',
          },
          power: {
            value: getScaledStat('coreFormation', 'Early', expectedPowerPerMuscle) * 1.6,
            stat: undefined,
            eqn: 'toxicity/maxtoxicity',
            upgradeKey: 'power',
          },
        },
        stacks: 1,
      },
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  name: 'Banded Injection Vest S (IV)',
  description:
    'This vest is lined with a series of tubes that can be filled with various substances. It is said that the original design was created by the alchemist, Zhi Xing, who used it to inject himself with various substances to test their effects. Normally, these vests are used to inject healing and restorative substances, vastly increased the defensive capabilities of the wearer.',
  icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'coreFormation',
  upgradeHarmonies: {
    // Two upgrades move Armour here: this one raises the buff's Armour, which
    // scales with Toxicity, while Enhancing Echo raises the vest's own Armour
    // line. Both are Armour, so the tooltip has to say which one it is.
    forge: harmonyStatUpgrade('defense', 'Armour', {
        tooltip:
          'Increase the <name>Armour</name> gained from <name>Toxicity</name> by <num>{change}%</num>',
      }),
    inscription: harmonyStatUpgrade('power', 'Power'),
    alchemical: harmonyStatUpgrade('stats_maxtoxicity', 'Max Toxicity'),
    resonance: harmonyStatUpgrade('stats_maxbarrier', 'Max Barrier'),
    eccentricDecree: harmonyStatUpgrade('stats_charisma', 'Charisma'),
    enhancingEcho: harmonyStatUpgrade('stats_defense', 'Armour'),
  },
};

export const bandedInjectionVestUV: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('pillarCreation', 1.9),
  stats: {
    defense: getClothingDefense('pillarCreation', 0.7),
    maxbarrier: Math.floor(getFlatHealth('pillarCreation', 'Early') * 0.4),
    maxtoxicity: 30,
  },
  buffs: [
    {
      buff: {
        name: 'Banded Injection Vest U (V)',
        icon,
        canStack: false,
        stats: {
          defense: {
            value: getClothingDefense('pillarCreation', 1.6),
            stat: undefined,
            eqn: 'toxicity/maxtoxicity',
            upgradeKey: 'defense',
          },
          power: {
            value: getScaledStat('pillarCreation', 'Early', expectedPowerPerMuscle) * 1.6,
            stat: undefined,
            eqn: 'toxicity/maxtoxicity',
            upgradeKey: 'power',
          },
        },
        stacks: 1,
      },
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  name: 'Banded Injection Vest U (V)',
  description:
    'This vest is lined with a series of tubes that can be filled with various substances. It is said that the original design was created by the alchemist, Zhi Xing, who used it to inject himself with various substances to test their effects. Normally, these vests are used to inject healing and restorative substances, vastly increased the defensive capabilities of the wearer.',
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'pillarCreation',
  upgradedFrom: bandedInjectionVestSIV,
  upgradeHarmonies: bandedInjectionVestSIV.upgradeHarmonies,
};

export const bandedInjectionVests = [
  bandedInjectionVestIII,
  bandedInjectionVestPlusIII,
  bandedInjectionVestIV,
  bandedInjectionVestPlusIV,
  bandedInjectionVestSIV,
  bandedInjectionVestUV,
  infusionVest,
  infusionVestPlus,
  infusionVestS,
];
