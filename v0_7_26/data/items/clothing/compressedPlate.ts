import { ClothingItem } from '../../../types/item';
import { harmonyStacksStep, harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';
import { getClothingDefense } from '../../../util/entityUtils';
import { getClothingCharisma } from '../../../util/getClothingCharisma';

import icon from '../../../assets/item/clothing/compressedPlate.png';

export const compressedPlate: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('coreFormation', 0.8),
  stats: {
    defense: getClothingDefense('coreFormation', 2),
    barrierMitigation: 5,
  },
  buffs: [
    {
      buff: {
        name: 'Compressed Plate',
        icon,
        canStack: false,
        stats: undefined,
        onRoundStartEffects: [
          {
            kind: 'buffSelf',
            buff: {
              name: 'Compressed Power',
              icon,
              canStack: true,
              stats: {
                power: {
                  value: 0.05,
                  stat: 'power',
                  scaling: 'stacks',
                  max: {
                    value: 0.05 * 7,
                    stat: 'power',
                  },
                },
              },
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
  name: 'Compressed Plate',
  description:
    'Forged from the pressurized resources harvested from the Shugou Chasm, this plate armour holds some of its suppressed power. Moving whilst wearing it is difficult, causing sudden bursts of power that can take opponents by surprise.',
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'coreFormation',
};

export const compressedPlatePlus: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('coreFormation', 0.9),
  stats: {
    defense: getClothingDefense('coreFormation', 2.2),
    barrierMitigation: 9,
  },
  buffs: [
    {
      buff: {
        name: 'Compressed Plate+',
        icon,
        canStack: false,
        stats: undefined,
        onRoundStartEffects: [
          {
            kind: 'buffSelf',
            buff: {
              name: 'Compressed Power',
              icon,
              canStack: true,
              stats: {
                power: {
                  value: 0.05,
                  stat: 'power',
                  scaling: 'stacks',
                  max: {
                    value: 0.05 * 8,
                    stat: 'power',
                  },
                },
              },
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
  name: 'Compressed Plate+',
  description:
    'Forged from the pressurized resources harvested from the Shugou Chasm, this plate armour holds some of its suppressed power. Moving whilst wearing it is difficult, causing sudden bursts of power that can take opponents by surprise.',
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'coreFormation',
};

export const compressedPlateS: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('coreFormation', 1),
  stats: {
    defense: getClothingDefense('coreFormation', 2.4),
    barrierMitigation: 13,
  },
  buffs: [
    {
      buff: {
        name: 'Compressed Plate S',
        icon,
        canStack: false,
        stats: undefined,
        onRoundStartEffects: [
          {
            kind: 'buffSelf',
            buff: {
              name: 'Compressed Power',
              icon,
              canStack: true,
              stats: {
                power: {
                  value: 0.05,
                  stat: 'power',
                  scaling: 'stacks',
                  upgradeKey: 'power',
                  max: {
                    value: 0.05 * 9,
                    stat: 'power',
                  },
                },
              },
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
              value: 6,
              stat: undefined,
              upgradeKey: 'startStacks',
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
  name: 'Compressed Plate S',
  description:
    'Forged from the pressurized resources harvested from the Shugou Chasm, this plate armour holds some of its suppressed power. Moving whilst wearing it is difficult, causing sudden bursts of power that can take opponents by surprise.',
  icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'coreFormation',
  upgradeHarmonies: {
    forge: harmonyStatUpgrade('power', 'Power', {
        tooltip:
          'Increase <name>Power</name> per stack of <name>Compressed Power</name> by <num>{change}%</num>',
      }),
    inscription: harmonyStacksStep('startStacks', 'Compressed Power', 8, {
        step: 3,
        tooltip:
          'Increase stacks of <name>Compressed Power</name> gained per round by <num>{change}</num>',
      }),
    alchemical: harmonyStatUpgrade('stats_barrierMitigation', 'Barrier Effectiveness'),
    resonance: harmonyStatUpgrade('stats_defense', 'Armour'),
    eccentricDecree: harmonyStatUpgrade('stats_charisma', 'Charisma'),
  },
};

export const compressedPlateUV: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('pillarCreation', 1),
  stats: {
    defense: getClothingDefense('pillarCreation', 2.4),
    barrierMitigation: 13,
  },
  buffs: [
    {
      buff: {
        name: 'Compressed Plate U (V)',
        icon,
        canStack: false,
        stats: undefined,
        onRoundStartEffects: [
          {
            kind: 'buffSelf',
            buff: {
              name: 'Compressed Power',
              icon,
              canStack: true,
              stats: {
                power: {
                  value: 0.05,
                  stat: 'power',
                  scaling: 'stacks',
                  upgradeKey: 'power',
                  max: {
                    value: 0.05 * 10,
                    stat: 'power',
                  },
                },
              },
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
              value: 7,
              stat: undefined,
              upgradeKey: 'startStacks',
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
  name: 'Compressed Plate U (V)',
  description:
    'Forged from the pressurized resources harvested from the Shugou Chasm, this plate armour holds some of its suppressed power. Moving whilst wearing it is difficult, causing sudden bursts of power that can take opponents by surprise.',
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'pillarCreation',
  upgradedFrom: compressedPlateS,
  upgradeHarmonies: compressedPlateS.upgradeHarmonies,
};

export const compressedPlates = [
  compressedPlate,
  compressedPlatePlus,
  compressedPlateS,
  compressedPlateUV,
];
