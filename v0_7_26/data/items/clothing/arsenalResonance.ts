import { getFlatHealth } from '../../../util/battleLengthToTTK';
import { ClothingItem, expectedArtefactPowerPerMeridian } from '../../../types';
import { harmonyStacksStep, harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';
import { getClothingDefense, getScaledStat } from '../../../util/entityUtils';
import { getClothingCharisma } from '../../../util/getClothingCharisma';
import { metalShard } from '../../techniques/weapon/weapon';
import buffIcon from '../../../assets/item/clothing/clothingBuffs/flowingResonance.png';
import icon from '../../../assets/item/clothing/arsenalResonance.png';
import { flow } from '../../techniques/fist/flow';
import { dancingArsenal, dancingArsenalPlus, dancingArsenalS } from './dancingArsenal';

export const arsenalResonance: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('coreFormation', 0.55),
  stats: {
    barrierMitigation: 7,
    maxhp: Math.floor(getFlatHealth('coreFormation', 'Late') * 0.1),
    defense: getClothingDefense('coreFormation', 1.3),
  },
  buffs: [
    {
      buff: {
        name: 'Flowing Resonance',
        icon: buffIcon,
        tooltip: `Each time you consume <name>Flow</name>, gain {triggered.buffSelf.amount} of <name>${metalShard.name}</name>.`,
        canStack: false,
        stats: {
          artefactpower: {
            stat: undefined,
            value: Math.floor(
              getScaledStat('coreFormation', 'Late', expectedArtefactPowerPerMeridian) * 0.0065,
            ),
            scaling: metalShard.name,
            max: {
              value: getScaledStat('coreFormation', 'Late', expectedArtefactPowerPerMeridian) * 0.3,
              stat: undefined,
            },
          },
        },
        triggeredBuffEffects: [
          {
            trigger: `spend.${flow.name}`,
            effects: [
              {
                kind: 'buffSelf',
                buff: metalShard,
                amount: {
                  value: 5,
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
  name: 'Arsenal Resonance',
  description:
    'Plate armor that resonates with both <name>Weapon</name> and <name>Fist</name> qi. An ancient tale tells of a powerful figure of the Azurite Empire. She rose to prominence very suddenly, with an overbearing usage of her dancing weapons. Her real fame however, came from her martial prowess as she broke taboo and additionally practiced techniques of the <name>Fist</name>, combining her footwork and weapons to be near impossible to corner and defeat. This armor was made to accept her <name>Fist</name> qi while still supplying her <name>Dancing Weapons</name> with resources in combat.',
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'coreFormation',
};

export const arsenalResonancePlus: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('coreFormation', 0.6),
  stats: {
    barrierMitigation: 9,
    maxhp: Math.floor(getFlatHealth('coreFormation', 'Late') * 0.13),
    defense: getClothingDefense('coreFormation', 1.6),
  },
  buffs: [
    {
      buff: {
        name: 'Flowing Resonance+',
        icon: buffIcon,
        tooltip: `Each time you consume <name>Flow</name>, gain {triggered.buffSelf.amount} of <name>${metalShard.name}</name>.`,
        canStack: false,
        stats: {
          artefactpower: {
            stat: undefined,
            value: Math.floor(
              getScaledStat('coreFormation', 'Late', expectedArtefactPowerPerMeridian) * 0.0075,
            ),
            scaling: metalShard.name,
            max: {
              value:
                getScaledStat('coreFormation', 'Late', expectedArtefactPowerPerMeridian) * 0.35,
              stat: undefined,
            },
          },
        },
        triggeredBuffEffects: [
          {
            trigger: `spend.${flow.name}`,
            effects: [
              {
                kind: 'buffSelf',
                buff: metalShard,
                amount: {
                  value: 5,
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
  name: 'Arsenal Resonance+',
  description:
    'Plate armor that resonates with both <name>Weapon</name> and <name>Fist</name> qi. An ancient tale tells of a powerful figure of the Azurite Empire. She rose to prominence very suddenly, with an overbearing usage of her dancing weapons. Her real fame however, came from her martial prowess as she broke taboo and additionally practiced techniques of the <name>Fist</name>, combining her footwork and weapons to be near impossible to corner and defeat. This armor was made to accept her <name>Fist</name> qi while still supplying her <name>Dancing Weapons</name> with resources in combat.',
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'coreFormation',
};

export const arsenalResonanceS: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('coreFormation', 0.65),
  stats: {
    barrierMitigation: 12,
    maxhp: Math.floor(getFlatHealth('coreFormation', 'Late') * 0.18),
    defense: getClothingDefense('coreFormation', 1.9),
  },
  buffs: [
    {
      buff: {
        name: 'Flowing Resonance S',
        icon: buffIcon,
        tooltip: `Each time you consume <name>Flow</name>, gain {triggered.buffSelf.amount} of <name>${metalShard.name}</name>.`,
        canStack: false,
        stats: {
          artefactpower: {
            stat: undefined,
            value: Math.floor(
              getScaledStat('coreFormation', 'Late', expectedArtefactPowerPerMeridian) * 0.01,
            ),
            scaling: metalShard.name,
            upgradeKey: 'artefactPower',
            max: {
              value: getScaledStat('coreFormation', 'Late', expectedArtefactPowerPerMeridian) * 0.4,
              stat: undefined,
              upgradeKey: 'artefactPower',
            },
          },
        },
        triggeredBuffEffects: [
          {
            trigger: `spend.${flow.name}`,
            effects: [
              {
                kind: 'buffSelf',
                buff: metalShard,
                amount: {
                  value: 5,
                  stat: undefined,
                  upgradeKey: 'stacks',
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
  name: 'Arsenal Resonance S',
  description:
    'Plate armor that resonates with both <name>Weapon</name> and <name>Fist</name> qi. An ancient tale tells of a powerful figure of the Azurite Empire. She rose to prominence very suddenly, with an overbearing usage of her dancing weapons. Her real fame however, came from her martial prowess as she broke taboo and additionally practiced techniques of the <name>Fist</name>, combining her footwork and weapons to be near impossible to corner and defeat. This armor was made to accept her <name>Fist</name> qi while still supplying her <name>Dancing Weapons</name> with resources in combat.',
  icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'coreFormation',
  upgradeHarmonies: {
    forge: harmonyStacksStep('stacks', 'Metal Shard', 8, { step: 2 }),
    inscription: harmonyStatUpgrade('artefactPower', 'Artefact Power', {
        threshold: 4,
        tooltip:
          'Increase <name>Artefact Power</name> per <name>Metal Shard</name> by <num>{change}%</num>',
      }),
    resonance: harmonyStatUpgrade('stats_maxhp', 'Max Health'),
    alchemical: harmonyStatUpgrade('stats_barrierMitigation', 'Barrier Effectiveness'),
    eccentricDecree: harmonyStatUpgrade('stats_defense', 'Armour'),
    enhancingEcho: harmonyStatUpgrade('stats_charisma', 'Charisma'),
  },
};

export const arsenalResonanceUV: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('pillarCreation', 0.65),
  stats: {
    barrierMitigation: 12,
    maxhp: Math.floor(getFlatHealth('pillarCreation', 'Late') * 0.18),
    defense: getClothingDefense('pillarCreation', 1.9),
  },
  buffs: [
    {
      buff: {
        name: 'Flowing Resonance U (V)',
        icon: buffIcon,
        tooltip: `Each time you consume <name>Flow</name>, gain a total of {triggered.buffSelf.amount} of <name>${metalShard.name}</name>.`,
        canStack: false,
        stats: {
          artefactpower: {
            stat: undefined,
            value: Math.floor(
              getScaledStat('pillarCreation', 'Late', expectedArtefactPowerPerMeridian) * 0.01,
            ),
            scaling: metalShard.name,
            upgradeKey: 'artefactPower',
            max: {
              value:
                getScaledStat('pillarCreation', 'Late', expectedArtefactPowerPerMeridian) * 0.4,
              stat: undefined,
              upgradeKey: 'artefactPower',
            },
          },
        },
        triggeredBuffEffects: [
          {
            trigger: `spend.${flow.name}`,
            effects: [
              {
                kind: 'buffSelf',
                buff: metalShard,
                amount: {
                  value: 5,
                  stat: undefined,
                  upgradeKey: 'stacks',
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
  name: 'Arsenal Resonance U (V)',
  description:
    'Plate armor that resonates with both <name>Weapon</name> and <name>Fist</name> qi. An ancient tale tells of a powerful figure of the Azurite Empire. She rose to prominence very suddenly, with an overbearing usage of her dancing weapons. Her real fame however, came from her martial prowess as she broke taboo and additionally practiced techniques of the <name>Fist</name>, combining her footwork and weapons to be near impossible to corner and defeat. This armor was made to accept her <name>Fist</name> qi while still supplying her <name>Dancing Weapons</name> with resources in combat.',
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'pillarCreation',
  upgradedFrom: arsenalResonanceS,
  upgradeHarmonies: arsenalResonanceS.upgradeHarmonies,
};

export const arsenalResonances = [
  arsenalResonance,
  arsenalResonancePlus,
  arsenalResonanceS,
  arsenalResonanceUV,
  dancingArsenal,
  dancingArsenalPlus,
  dancingArsenalS,
];
