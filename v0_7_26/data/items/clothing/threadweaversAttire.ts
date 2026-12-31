import { getFlatHealth } from '../../../util/battleLengthToTTK';
import { ClothingItem } from '../../../types';
import { getClothingDefense } from '../../../util/entityUtils';
import { flag } from '../../../util/flag';
import { getClothingCharisma } from '../../../util/getClothingCharisma';
import { harmonyStacksStep, harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';
import { celestialRotation, moonlight, sunlight } from '../../techniques/celestial/celestial';

import icon from '../../../assets/item/clothing/threadweaversAttire.png';

export const threadweaversAttire: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('pillarCreation', 1.2),
  stats: {
    defense: getClothingDefense('pillarCreation', 0.5),
    maxbarrier: Math.floor(getFlatHealth('pillarCreation', 'Early') * 0.2),
    celestialBoost: 10,
  },
  name: "Threadweaver's Attire",
  description:
    'Woven from the dualistic fabrics of the Linghuang Weaver, this attire shimmers with the vast unknowableness of the firmament. Those peering too deeply at its intricate stitches may find themselves lost within their depths, their minds going to far off places that none on this world have ever seen.',
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'pillarCreation',
  buffs: [
    {
      buff: {
        name: "Threadweaver's Attire",
        icon,
        canStack: false,
        stats: undefined,
        tooltip: `After each technique, if there is <name>Moonlight</name> then heal {heal.amount} health, if there is <name>Sunlight</name> then gain {barrier.amount} barrier.
        <br/>
        Each time you convert between <name>Sunlight</name> and <name>Moonlight</name>, gain <name>Threadwoven</name>.`,
        beforeTechniqueEffects: [
          {
            kind: 'heal',
            condition: {
              kind: 'condition',
              condition: `${flag(moonlight.name)} > 0`,
            },
            amount: {
              value: 0.25,
              stat: 'power',
            },
          },
          {
            kind: 'barrier',
            condition: {
              kind: 'condition',
              condition: `${flag(sunlight.name)} > 0`,
            },
            amount: {
              value: 0.25,
              stat: 'power',
            },
          },
        ],
        triggeredBuffEffects: [
          {
            trigger: celestialRotation,
            effects: [
              {
                kind: 'buffSelf',
                buff: {
                  name: 'Threadwoven',
                  icon,
                  canStack: true,
                  stats: {
                    power: {
                      value: 0.4,
                      stat: 'power',
                    },
                  },
                  tooltip: 'Removed after the next technique.',
                  afterTechniqueEffects: [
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
};

export const threadweaversAttirePlus: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('pillarCreation', 1.4),
  stats: {
    defense: getClothingDefense('pillarCreation', 0.5),
    maxbarrier: Math.floor(getFlatHealth('pillarCreation', 'Early') * 0.25),
    celestialBoost: 20,
  },
  name: "Threadweaver's Attire+",
  description:
    'Woven from the dualistic fabrics of the Linghuang Weaver, this attire shimmers with the vast unknowableness of the firmament. Those peering too deeply at its intricate stitches may find themselves lost within their depths, their minds going to far off places that none on this world have ever seen.',
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'pillarCreation',
  buffs: [
    {
      buff: {
        name: "Threadweaver's Attire+",
        icon,
        canStack: false,
        stats: undefined,
        tooltip: `After each technique, if there is <name>Moonlight</name> then heal {heal.amount} health, if there is <name>Sunlight</name> then gain {barrier.amount} barrier.
        <br/>
        Each time you convert between <name>Sunlight</name> and <name>Moonlight</name>, gain <name>Threadwoven+</name>.`,
        beforeTechniqueEffects: [
          {
            kind: 'heal',
            condition: {
              kind: 'condition',
              condition: `${flag(moonlight.name)} > 0`,
            },
            amount: {
              value: 0.35,
              stat: 'power',
            },
          },
          {
            kind: 'barrier',
            condition: {
              kind: 'condition',
              condition: `${flag(sunlight.name)} > 0`,
            },
            amount: {
              value: 0.35,
              stat: 'power',
            },
          },
        ],
        triggeredBuffEffects: [
          {
            trigger: celestialRotation,
            effects: [
              {
                kind: 'buffSelf',
                buff: {
                  name: 'Threadwoven+',
                  icon,
                  canStack: true,
                  stats: {
                    power: {
                      value: 0.5,
                      stat: 'power',
                    },
                  },
                  tooltip: 'Removed after the next technique.',
                  afterTechniqueEffects: [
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
};

export const threadweaversAttireS: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('pillarCreation', 1.6),
  stats: {
    defense: getClothingDefense('pillarCreation', 0.5),
    maxbarrier: Math.floor(getFlatHealth('pillarCreation', 'Early') * 0.3),
    celestialBoost: 30,
  },
  name: "Threadweaver's Attire S",
  description:
    'Woven from the dualistic fabrics of the Linghuang Weaver, this attire shimmers with the vast unknowableness of the firmament. Those peering too deeply at its intricate stitches may find themselves lost within their depths, their minds going to far off places that none on this world have ever seen.',
  icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'pillarCreation',
  upgradeHarmonies: {
    resonance: harmonyStatUpgrade('stats_defense', 'Armour'),
    forge: harmonyStatUpgrade('stats_maxbarrier', 'Max Barrier'),
    alchemical: harmonyStatUpgrade('stats_celestialBoost', 'Celestial Boost'),
    enhancingEcho: harmonyStatUpgrade('stats_charisma', 'Charisma'),
    // The Threadwoven S grant is the item's secondary effect; route Inscribed
    // Patterns to it so every harmony choice moves something the player feels
    // (#7939).
    inscription: harmonyStacksStep('threadwovenStacks', 'Threadwoven S', 13),
  },
  buffs: [
    {
      buff: {
        name: "Threadweaver's Attire S",
        icon,
        canStack: false,
        stats: undefined,
        tooltip: `After each technique, if there is <name>Moonlight</name> then heal {heal.amount} health, if there is <name>Sunlight</name> then gain {barrier.amount} barrier.
        <br/>
        Each time you convert between <name>Sunlight</name> and <name>Moonlight</name>, gain {triggered.buffSelf.amount} of <name>Threadwoven S</name>.`,
        beforeTechniqueEffects: [
          {
            kind: 'heal',
            condition: {
              kind: 'condition',
              condition: `${flag(moonlight.name)} > 0`,
            },
            amount: {
              value: 0.45,
              stat: 'power',
            },
          },
          {
            kind: 'barrier',
            condition: {
              kind: 'condition',
              condition: `${flag(sunlight.name)} > 0`,
            },
            amount: {
              value: 0.45,
              stat: 'power',
            },
          },
        ],
        triggeredBuffEffects: [
          {
            trigger: celestialRotation,
            effects: [
              {
                kind: 'buffSelf',
                buff: {
                  name: 'Threadwoven S',
                  icon,
                  canStack: true,
                  stats: {
                    power: {
                      value: 0.6,
                      stat: 'power',
                    },
                  },
                  tooltip: 'Removed after the next technique.',
                  afterTechniqueEffects: [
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
                amount: {
                  value: 1,
                  stat: undefined,
                  // Tag the Threadwoven S grant so a harmony can scale the
                  // secondary effect (#7939). Mirrors the Meteorfall Mantle
                  // and Goldfang Gauntlets patterns of exposing the
                  // unique-buff value via `upgradeKey`.
                  upgradeKey: 'threadwovenStacks',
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
};

export const threadweaversAttireUVI: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('lifeFlourishing', 1.6),
  stats: {
    defense: getClothingDefense('lifeFlourishing', 0.5),
    maxbarrier: Math.floor(getFlatHealth('lifeFlourishing', 'Early') * 0.3),
    celestialBoost: 40,
  },
  name: "Threadweaver's Attire U (VI)",
  description:
    'Woven from the dualistic fabrics of the Linghuang Weaver, this attire shimmers with the vast unknowableness of the firmament. Those peering too deeply at its intricate stitches may find themselves lost within their depths, their minds going to far off places that none on this world have ever seen.',
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'lifeFlourishing',
  upgradedFrom: threadweaversAttireS,
  upgradeHarmonies: threadweaversAttireS.upgradeHarmonies,
  buffs: [
    {
      buff: {
        name: "Threadweaver's Attire U (VI)",
        icon,
        canStack: false,
        stats: undefined,
        tooltip: `After each technique, if there is <name>Moonlight</name> then heal {heal.amount} health, if there is <name>Sunlight</name> then gain {barrier.amount} barrier.
        <br/>
        Each time you convert between <name>Sunlight</name> and <name>Moonlight</name>, gain {triggered.buffSelf.amount} of <name>Threadwoven U</name>.`,
        beforeTechniqueEffects: [
          {
            kind: 'heal',
            condition: {
              kind: 'condition',
              condition: `${flag(moonlight.name)} > 0`,
            },
            amount: {
              value: 0.6,
              stat: 'power',
            },
          },
          {
            kind: 'barrier',
            condition: {
              kind: 'condition',
              condition: `${flag(sunlight.name)} > 0`,
            },
            amount: {
              value: 0.6,
              stat: 'power',
            },
          },
        ],
        triggeredBuffEffects: [
          {
            trigger: celestialRotation,
            effects: [
              {
                kind: 'buffSelf',
                buff: {
                  name: 'Threadwoven U',
                  icon,
                  canStack: true,
                  stats: {
                    power: {
                      value: 0.8,
                      stat: 'power',
                    },
                  },
                  tooltip: 'Removed after the next technique.',
                  afterTechniqueEffects: [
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
};

export const threadweaversAttires = [
  threadweaversAttire,
  threadweaversAttirePlus,
  threadweaversAttireS,
  threadweaversAttireUVI,
];
