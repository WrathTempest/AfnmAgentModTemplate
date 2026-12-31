import { ClothingItem } from '../../../types';
import { getClothingDefense } from '../../../util/entityUtils';
import { getClothingCharisma } from '../../../util/getClothingCharisma';
import { harmonyStacksStep, harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';

import icon from '../../../assets/item/clothing/volatileSynthesisRobes.png';

export const volatileSynthesisRobes: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('pillarCreation', 1),
  stats: {
    defense: getClothingDefense('pillarCreation', 0.5),
    itemEffectiveness: 5,
    maxtoxicity: 40,
  },
  name: 'Volatile Synthesis Robes',
  description:
    'Lined with hundreds of hair-thin needles connected to reservoirs of concentrated toxins, these robes represent Mao Mao\'s most unhinged breakthrough. The needles automatically pierce the wearer\'s skin when their body can handle more poison, injecting precise doses while the embedded formations use that fresh toxicity to catalyze violent reactions with any pills in the bloodstream. Most alchemists consider this approach suicidal. Mao Mao calls it "collaborative chemistry between cultivator and poison."',
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'pillarCreation',
  buffs: [
    {
      buff: {
        name: 'Volatile Synthesis',
        icon,
        canStack: false,
        statsTooltip:
          'Gain {power} <name>Power</name> and {artefactpower} <name>Artefact Power</name> for each active <name>Pill</name> buff.',
        stats: {
          power: {
            value: 0.05,
            stat: 'power',
            eqn: 'unique_Pill',
          },
          artefactpower: {
            value: 0.05,
            stat: 'artefactpower',
            eqn: 'unique_Pill',
          },
        },
        tooltip:
          'At the start of each round, if you have at least <num>25</num> available toxicity add {roundStart.[0].amount.stacks} to each <name>Pill</name> buff and gain <num>25</num> toxicity.',
        onRoundStartEffects: [
          {
            kind: 'modifyBuffGroup',
            condition: {
              kind: 'condition',
              condition: 'maxtoxicity-toxicity >= 25',
            },
            group: 'Pill',
            amount: {
              value: 1,
              stat: undefined,
            },
          },
          {
            kind: 'cleanseToxicity',
            amount: {
              value: -25,
              stat: undefined,
            },
          },
        ],
        stacks: 1,
        cantUpgrade: true,
      },
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

export const volatileSynthesisRobesPlus: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('pillarCreation', 1.2),
  stats: {
    defense: getClothingDefense('pillarCreation', 0.5),
    itemEffectiveness: 7,
    maxtoxicity: 50,
  },
  name: 'Volatile Synthesis Robes+',
  description:
    'Lined with hundreds of hair-thin needles connected to reservoirs of concentrated toxins, these robes represent Mao Mao\'s most unhinged breakthrough. The needles automatically pierce the wearer\'s skin when their body can handle more poison, injecting precise doses while the embedded formations use that fresh toxicity to catalyze violent reactions with any pills in the bloodstream. Most alchemists consider this approach suicidal. Mao Mao calls it "collaborative chemistry between cultivator and poison."',
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'pillarCreation',
  buffs: [
    {
      buff: {
        name: 'Volatile Synthesis+',
        icon,
        canStack: false,
        statsTooltip:
          'Gain {power} <name>Power</name> and {artefactpower} <name>Artefact Power</name> for each active <name>Pill</name> buff.',
        stats: {
          power: {
            value: 0.07,
            stat: 'power',
            eqn: 'unique_Pill',
          },
          artefactpower: {
            value: 0.07,
            stat: 'artefactpower',
            eqn: 'unique_Pill',
          },
        },
        tooltip:
          'At the start of each round, if you have at least <num>25</num> available toxicity add {roundStart.[0].amount.stacks} to each <name>Pill</name> buff and gain <num>25</num> toxicity.',
        onRoundStartEffects: [
          {
            kind: 'modifyBuffGroup',
            condition: {
              kind: 'condition',
              condition: 'maxtoxicity-toxicity >= 25',
            },
            group: 'Pill',
            amount: {
              value: 1,
              stat: undefined,
            },
          },
          {
            kind: 'cleanseToxicity',
            amount: {
              value: -25,
              stat: undefined,
            },
          },
        ],
        stacks: 1,
        cantUpgrade: true,
      },
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

export const volatileSynthesisRobesS: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('pillarCreation', 1.4),
  stats: {
    defense: getClothingDefense('pillarCreation', 0.5),
    itemEffectiveness: 10,
    maxtoxicity: 60,
  },
  name: 'Volatile Synthesis Robes S',
  description:
    'Lined with hundreds of hair-thin needles connected to reservoirs of concentrated toxins, these robes represent Mao Mao\'s most unhinged breakthrough. The needles automatically pierce the wearer\'s skin when their body can handle more poison, injecting precise doses while the embedded formations use that fresh toxicity to catalyze violent reactions with any pills in the bloodstream. Most alchemists consider this approach suicidal. Mao Mao calls it "collaborative chemistry between cultivator and poison."',
  icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'pillarCreation',
  upgradeHarmonies: {
    forge: harmonyStatUpgrade('stats_defense', 'Armour'),
    eccentricDecree: harmonyStatUpgrade('stats_charisma', 'Charisma'),
    resonance: harmonyStatUpgrade('volatilePower', 'Synthesis Power', { percent: 10 }),
    alchemical: harmonyStacksStep('pillStacks', 'Pill', 13),
  },
  buffs: [
    {
      buff: {
        name: 'Volatile Synthesis S',
        icon,
        canStack: false,
        statsTooltip:
          'Gain {power} <name>Power</name> and {artefactpower} <name>Artefact Power</name> for each active <name>Pill</name> buff.',
        stats: {
          power: {
            value: 0.1,
            stat: 'power',
            eqn: 'unique_Pill',
            upgradeKey: 'volatilePower',
          },
          artefactpower: {
            value: 0.1,
            stat: 'artefactpower',
            eqn: 'unique_Pill',
            upgradeKey: 'volatilePower',
          },
        },
        tooltip:
          'At the start of each round, if you have at least <num>25</num> available toxicity add {roundStart.[0].amount.stacks} to each <name>Pill</name> buff and gain <num>25</num> toxicity.',
        onRoundStartEffects: [
          {
            kind: 'modifyBuffGroup',
            condition: {
              kind: 'condition',
              condition: 'maxtoxicity-toxicity >= 25',
            },
            group: 'Pill',
            amount: {
              value: 1,
              stat: undefined,
              upgradeKey: 'pillStacks',
            },
          },
          {
            kind: 'cleanseToxicity',
            amount: {
              value: -25,
              stat: undefined,
            },
          },
        ],
        stacks: 1,
        cantUpgrade: true,
      },
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

export const volatileSynthesisRobesUVI: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('lifeFlourishing', 1.4),
  stats: {
    defense: getClothingDefense('lifeFlourishing', 0.5),
    itemEffectiveness: 13,
    maxtoxicity: 80,
  },
  name: 'Volatile Synthesis Robes U (VI)',
  description:
    'Lined with hundreds of hair-thin needles connected to reservoirs of concentrated toxins, these robes represent Mao Mao\'s most unhinged breakthrough. The needles automatically pierce the wearer\'s skin when their body can handle more poison, injecting precise doses while the embedded formations use that fresh toxicity to catalyze violent reactions with any pills in the bloodstream. Most alchemists consider this approach suicidal. Mao Mao calls it "collaborative chemistry between cultivator and poison."',
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'lifeFlourishing',
  upgradedFrom: volatileSynthesisRobesS,
  upgradeHarmonies: volatileSynthesisRobesS.upgradeHarmonies,
  buffs: [
    {
      buff: {
        name: 'Volatile Synthesis U',
        icon,
        canStack: false,
        statsTooltip:
          'Gain {power} <name>Power</name> and {artefactpower} <name>Artefact Power</name> for each active <name>Pill</name> buff.',
        stats: {
          power: {
            value: 0.13,
            stat: 'power',
            eqn: 'unique_Pill',
            upgradeKey: 'volatilePower',
          },
          artefactpower: {
            value: 0.13,
            stat: 'artefactpower',
            eqn: 'unique_Pill',
            upgradeKey: 'volatilePower',
          },
        },
        tooltip:
          'At the start of each round, if you have at least <num>25</num> available toxicity add {roundStart.[0].amount.stacks} to each <name>Pill</name> buff and gain <num>25</num> toxicity.',
        onRoundStartEffects: [
          {
            kind: 'modifyBuffGroup',
            condition: {
              kind: 'condition',
              condition: 'maxtoxicity-toxicity >= 25',
            },
            group: 'Pill',
            amount: {
              value: 1,
              stat: undefined,
              upgradeKey: 'pillStacks',
            },
          },
          {
            kind: 'cleanseToxicity',
            amount: {
              value: -25,
              stat: undefined,
            },
          },
        ],
        stacks: 1,
        cantUpgrade: true,
      },
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

export const volatileSynthesisRobesList = [
  volatileSynthesisRobes,
  volatileSynthesisRobesPlus,
  volatileSynthesisRobesS,
  volatileSynthesisRobesUVI,
];
