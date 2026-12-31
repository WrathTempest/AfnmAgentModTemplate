import { harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';
import { ClothingItem } from '../../../types/item';
import { getClothingDefense } from '../../../util/entityUtils';
import { getClothingCharisma } from '../../../util/getClothingCharisma';
import {
  pureLianjinBandolier,
  pureLianjinBandolierPlus,
  pureLianjinBandolierS,
} from './pureLianjinBandolier';

import icon from '../../../assets/item/clothing/lianjinBandolier.png';

export const lianjinBandolier: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('coreFormation', 1),
  stats: {
    defense: getClothingDefense('coreFormation', 0.5),
    resistance: -50,
    itemEffectiveness: 15,
  },
  buffs: [
    {
      buff: {
        name: 'Lianjin',
        icon,
        canStack: false,
        stats: {
          power: {
            value: 0.005,
            stat: 'power',
            scaling: 'toxicity',
            max: {
              value: 1,
              stat: 'power',
            },
          },
          barrierMitigation: {
            value: 0.1,
            stat: undefined,
            scaling: 'toxicity',
            max: {
              value: 10,
              stat: undefined,
            },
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
  name: 'Lianjin Bandolier',
  description:
    'A bandolier that contains a special concoction known as Lianjin. When in the presence of pill toxicity it morphs into a heady potion that can grant unparalleled power, though such strength comes at a cost.',
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'coreFormation',
};

export const lianjinBandolierPlus: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('coreFormation', 1.2),
  stats: {
    defense: getClothingDefense('coreFormation', 0.5),
    resistance: -45,
    itemEffectiveness: 20,
  },
  buffs: [
    {
      buff: {
        name: 'Lianjin+',
        icon,
        canStack: false,
        stats: {
          power: {
            value: 0.005,
            stat: 'power',
            scaling: 'toxicity',
            max: {
              value: 2,
              stat: 'power',
            },
          },
          barrierMitigation: {
            value: 0.1,
            stat: undefined,
            scaling: 'toxicity',
            max: {
              value: 20,
              stat: undefined,
            },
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
  name: 'Lianjin Bandolier+',
  description:
    'A bandolier that contains a special concoction known as Lianjin. When in the presence of pill toxicity it morphs into a heady potion that can grant unparalleled power, though such strength comes at a cost.',
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'coreFormation',
};

export const lianjinBandolierS: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('coreFormation', 1.3),
  stats: {
    defense: getClothingDefense('coreFormation', 0.5),
    resistance: -40,
    itemEffectiveness: 25,
  },
  buffs: [
    {
      buff: {
        name: 'Lianjin S',
        icon,
        canStack: false,
        stats: {
          power: {
            value: 0.005,
            stat: 'power',
            scaling: 'toxicity',
            upgradeKey: 'power',
            max: {
              value: 3,
              stat: 'power',
              upgradeKey: 'powerMax',
            },
          },
          barrierMitigation: {
            value: 0.1,
            stat: undefined,
            scaling: 'toxicity',
            upgradeKey: 'barrier',
            max: {
              value: 30,
              stat: undefined,
              upgradeKey: 'barrierMax',
            },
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
  name: 'Lianjin Bandolier S',
  description:
    'A bandolier that contains a special concoction known as Lianjin. When in the presence of pill toxicity it morphs into a heady potion that can grant unparalleled power, though such strength comes at a cost.',
  icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'coreFormation',
  upgradeHarmonies: {
    forge: harmonyStatUpgrade('power', 'Power', {
        tooltip:
          'Increase <name>Power</name> gained per <name>Toxicity</name> by <num>{change}%</num>',
      }),
    alchemical: harmonyStatUpgrade('powerMax', 'Power', {
        tooltip: 'Increase maximum <name>Power</name> by <num>{change}%</num>',
      }),
    inscription: harmonyStatUpgrade('barrierMax', 'Barrier Effectiveness', {
        tooltip: 'Increase maximum <name>Barrier Effectiveness</name> by <num>{change}%</num>',
      }),
    resonance: harmonyStatUpgrade('barrier', 'Barrier Effectiveness', {
        tooltip:
          'Increase <name>Barrier Effectiveness</name> gained per <name>Toxicity</name> by <num>{change}%</num>',
      }),
    eccentricDecree: harmonyStatUpgrade('stats_itemEffectiveness', 'Item Effectiveness'),
    enhancingEcho: harmonyStatUpgrade('stats_resistance', 'Toxicity Resistance'),
  },
};

export const lianjinBandolierUV: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('pillarCreation', 1.3),
  stats: {
    defense: getClothingDefense('pillarCreation', 0.5),
    resistance: -40,
    itemEffectiveness: 30,
  },
  buffs: [
    {
      buff: {
        name: 'Lianjin U (V)',
        icon,
        canStack: false,
        stats: {
          power: {
            value: 0.005,
            stat: 'power',
            scaling: 'toxicity',
            upgradeKey: 'power',
            max: {
              value: 4,
              stat: 'power',
              upgradeKey: 'powerMax',
            },
          },
          barrierMitigation: {
            value: 0.1,
            stat: undefined,
            scaling: 'toxicity',
            upgradeKey: 'barrier',
            max: {
              value: 40,
              stat: undefined,
              upgradeKey: 'barrierMax',
            },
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
  name: 'Lianjin Bandolier U (V)',
  description:
    'A bandolier that contains a special concoction known as Lianjin. When in the presence of pill toxicity it morphs into a heady potion that can grant unparalleled power, though such strength comes at a cost.',
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'pillarCreation',
  upgradedFrom: lianjinBandolierS,
  upgradeHarmonies: lianjinBandolierS.upgradeHarmonies,
};

export const lianjinBandoliers = [
  lianjinBandolier,
  lianjinBandolierPlus,
  lianjinBandolierS,
  lianjinBandolierUV,
  pureLianjinBandolier,
  pureLianjinBandolierPlus,
  pureLianjinBandolierS,
];
