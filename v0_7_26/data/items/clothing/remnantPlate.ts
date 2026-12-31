import { Buff, ClothingItem } from '../../../types';
import {
  harmonyStacksStep,
  harmonyStatStep,
  harmonyStatUpgrade,
} from '../../../util/harmonyUpgradeHelpers';
import { getClothingDefense } from '../../../util/entityUtils';
import { getClothingCharisma } from '../../../util/getClothingCharisma';
import {
  focusedSuppression,
  instinctualDefense,
  wildGrowth,
} from '../../techniques/none/starObservers/starBuffs';
import icon from '../../../assets/item/clothing/remnantPlate.png';

const remnantCycleBase: Buff = {
  name: 'Remnant Cycle',
  icon,
  canStack: true,
  tooltip: `Gain differing effects based on the current cycle:<br/>
        Cycle <num>1</num>: At the start of the round, gain <name>Wild Growth</name>.<br/>
        Cycle <num>2</num>: At the start of the round, gain <name>Instinctual Defense</name>.<br/>
        Cycle <num>3</num>: At the start of the round, gain <name>Focused Suppression</name>.<br/>
        Then, progress the cycle forward.`,
  stats: undefined,
  onRoundStartEffects: [
    {
      kind: 'buffSelf',
      condition: {
        kind: 'buff',
        buff: 'self',
        mode: 'equal',
        count: 1,
      },
      buff: wildGrowth,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
    {
      kind: 'buffSelf',
      condition: {
        kind: 'buff',
        buff: 'self',
        mode: 'equal',
        count: 2,
      },
      buff: instinctualDefense,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
    {
      kind: 'buffSelf',
      condition: {
        kind: 'buff',
        buff: 'self',
        mode: 'equal',
        count: 3,
      },
      buff: focusedSuppression,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
    {
      kind: 'add',
      condition: {
        kind: 'buff',
        buff: 'self',
        mode: 'less',
        count: 3,
      },
      amount: {
        value: 1,
        stat: undefined,
      },
    },
    {
      kind: 'add',
      condition: {
        kind: 'buff',
        buff: 'self',
        mode: 'equal',
        count: 3,
      },
      amount: {
        value: -2,
        stat: undefined,
      },
    },
  ],
  stacks: 1,
};

const remnantCycleBasePlus: Buff = {
  name: 'Remnant Cycle',
  icon,
  canStack: true,
  tooltip: `Gain differing effects based on the current cycle:<br/>
        Cycle <num>1</num>: At the start of the round, gain <name>Wild Growth</name>.<br/>
        Cycle <num>2</num>: At the start of the round, gain <num>2</num> stacks of <name>Instinctual Defense</name>.<br/>
        Cycle <num>3</num>: At the start of the round, gain <name>Focused Suppression</name>.<br/>
        Then, progress the cycle forward.`,
  stats: undefined,
  onRoundStartEffects: [
    {
      kind: 'buffSelf',
      condition: {
        kind: 'buff',
        buff: 'self',
        mode: 'equal',
        count: 1,
      },
      buff: wildGrowth,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
    {
      kind: 'buffSelf',
      condition: {
        kind: 'buff',
        buff: 'self',
        mode: 'equal',
        count: 2,
      },
      buff: instinctualDefense,
      amount: {
        value: 2,
        stat: undefined,
      },
    },
    {
      kind: 'buffSelf',
      condition: {
        kind: 'buff',
        buff: 'self',
        mode: 'equal',
        count: 3,
      },
      buff: focusedSuppression,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
    {
      kind: 'add',
      condition: {
        kind: 'buff',
        buff: 'self',
        mode: 'less',
        count: 3,
      },
      amount: {
        value: 1,
        stat: undefined,
      },
    },
    {
      kind: 'add',
      condition: {
        kind: 'buff',
        buff: 'self',
        mode: 'equal',
        count: 3,
      },
      amount: {
        value: -2,
        stat: undefined,
      },
    },
  ],
  stacks: 1,
};

const remnantCycleBaseS: Buff = {
  name: 'Remnant Cycle',
  icon,
  canStack: true,
  tooltip: `Gain differing effects based on the current cycle:<br/>
        Cycle <num>1</num>: At the start of the round, gain <name>Wild Growth</name>.<br/>
        Cycle <num>2</num>: At the start of the round, gain {roundStart.[1].amount} of <name>Instinctual Defense</name>.<br/>
        Cycle <num>3</num>: At the start of the round, gain <name>Focused Suppression</name>.<br/>
        Then, progress the cycle forward.`,
  stats: undefined,
  onRoundStartEffects: [
    {
      kind: 'buffSelf',
      condition: {
        kind: 'buff',
        buff: 'self',
        mode: 'equal',
        count: 1,
      },
      buff: wildGrowth,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
    {
      kind: 'buffSelf',
      condition: {
        kind: 'buff',
        buff: 'self',
        mode: 'equal',
        count: 2,
      },
      buff: instinctualDefense,
      amount: {
        value: 3,
        stat: undefined,
        upgradeKey: 'stacks',
      },
    },
    {
      kind: 'buffSelf',
      condition: {
        kind: 'buff',
        buff: 'self',
        mode: 'equal',
        count: 3,
      },
      buff: focusedSuppression,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
    {
      kind: 'add',
      condition: {
        kind: 'buff',
        buff: 'self',
        mode: 'less',
        count: 3,
      },
      amount: {
        value: 1,
        stat: undefined,
      },
    },
    {
      kind: 'add',
      condition: {
        kind: 'buff',
        buff: 'self',
        mode: 'equal',
        count: 3,
      },
      amount: {
        value: -2,
        stat: undefined,
      },
    },
  ],
  stacks: 1,
};

export const remnantPlate: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('meridianOpening', 1.5),
  stats: {
    defense: getClothingDefense('meridianOpening', 2.4),
  },
  buffs: [
    {
      buff: {
        ...remnantCycleBase,
        stats: {
          maxhp: {
            value: -0.1,
            stat: 'maxhp',
          },
        },
      },
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  name: 'Remnant Plate',
  description:
    'Forged from the hardened scraps of disparate spirit beasts, this plate imparts cyclic traits on the user. The trace energies left from the materials used to forge this piece of armour constantly ebb and flow, almost as if trying to escape from the plate itself. Careful harnessing of this energy allows for the user to gain a variety of benefits.',
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'meridianOpening',
};

export const remnantPlatePlus: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('meridianOpening', 1.75),
  stats: {
    defense: getClothingDefense('meridianOpening', 3.05),
  },
  buffs: [
    {
      buff: {
        ...remnantCycleBasePlus,
        stats: {
          maxhp: {
            value: -0.1,
            stat: 'maxhp',
          },
        },
      },
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  name: 'Remnant Plate+',
  description:
    'Forged from the hardened scraps of disparate spirit beasts, this plate imparts cyclic traits on the user. The trace energies left from the materials used to forge this piece of armour constantly ebb and flow, almost as if trying to escape from the plate itself. Careful harnessing of this energy allows for the user to gain a variety of benefits.',
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'meridianOpening',
};

export const remnantPlateIII: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('qiCondensation', 1.5),
  stats: {
    defense: getClothingDefense('qiCondensation', 2.4),
  },
  buffs: [
    {
      buff: {
        ...remnantCycleBase,
        stats: {
          maxhp: {
            value: -0.12,
            stat: 'maxhp',
          },
          power: {
            value: 0.02,
            stat: 'power',
          },
        },
      },
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  name: 'Remnant Plate (III)',
  description:
    'Forged from the hardened scraps of disparate spirit beasts, this plate imparts cyclic traits on the user. The trace energies left from the materials used to forge this piece of armour constantly ebb and flow, almost as if trying to escape from the plate itself. Careful harnessing of this energy allows for the user to gain a variety of benefits.',
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'qiCondensation',
};

export const remnantPlateIIIPlus: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('qiCondensation', 1.75),
  stats: {
    defense: getClothingDefense('qiCondensation', 3.05),
  },
  buffs: [
    {
      buff: {
        ...remnantCycleBasePlus,
        stats: {
          maxhp: {
            value: -0.12,
            stat: 'maxhp',
          },
          power: {
            value: 0.02,
            stat: 'power',
          },
        },
      },
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  name: 'Remnant Plate+ (III)',
  description:
    'Forged from the hardened scraps of disparate spirit beasts, this plate imparts cyclic traits on the user. The trace energies left from the materials used to forge this piece of armour constantly ebb and flow, almost as if trying to escape from the plate itself. Careful harnessing of this energy allows for the user to gain a variety of benefits.',
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'qiCondensation',
};

export const remnantPlateIV: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('coreFormation', 1.5),
  stats: {
    defense: getClothingDefense('coreFormation', 2.4),
  },
  buffs: [
    {
      buff: {
        ...remnantCycleBase,
        stats: {
          maxhp: {
            value: -0.14,
            stat: 'maxhp',
          },
          power: {
            value: 0.04,
            stat: 'power',
          },
        },
      },
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  name: 'Remnant Plate (IV)',
  description:
    'Forged from the hardened scraps of disparate spirit beasts, this plate imparts cyclic traits on the user. The trace energies left from the materials used to forge this piece of armour constantly ebb and flow, almost as if trying to escape from the plate itself. Careful harnessing of this energy allows for the user to gain a variety of benefits.',
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'coreFormation',
};

export const remnantPlateIVPlus: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('coreFormation', 1.75),
  stats: {
    defense: getClothingDefense('coreFormation', 3.05),
  },
  buffs: [
    {
      buff: {
        ...remnantCycleBasePlus,
        stats: {
          maxhp: {
            value: -0.14,
            stat: 'maxhp',
          },
          power: {
            value: 0.04,
            stat: 'power',
          },
        },
      },
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  name: 'Remnant Plate+ (IV)',
  description:
    'Forged from the hardened scraps of disparate spirit beasts, this plate imparts cyclic traits on the user. The trace energies left from the materials used to forge this piece of armour constantly ebb and flow, almost as if trying to escape from the plate itself. Careful harnessing of this energy allows for the user to gain a variety of benefits.',
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'coreFormation',
};

export const remnantPlateSIV: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('coreFormation', 1.89),
  stats: {
    defense: getClothingDefense('coreFormation', 3.41),
  },
  buffs: [
    {
      buff: {
        ...remnantCycleBaseS,
        stats: {
          maxhp: {
            value: -0.14,
            stat: 'maxhp',
            upgradeKey: `maxHP`,
          },
          power: {
            value: 0.04,
            stat: 'power',
            upgradeKey: `powerBuff`,
          },
        },
      },
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  name: 'Remnant Plate S (IV)',
  description:
    'Forged from the hardened scraps of disparate spirit beasts, this plate imparts cyclic traits on the user. The trace energies left from the materials used to forge this piece of armour constantly ebb and flow, almost as if trying to escape from the plate itself. Careful harnessing of this energy allows for the user to gain a variety of benefits.',
  icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'coreFormation',
  upgradeHarmonies: {
    forge: harmonyStacksStep('stacks', 'Instinctual Defense', 6, {
        tooltip: 'Increase <name>Instinctual Defense</name> stacks gained by <num>{change}</num>',
      }),
    alchemical: harmonyStatUpgrade('powerBuff', "Remnant Cycle's Power", {
        tooltip: "Increase <name>Remnant Cycle's Power</name> by <num>{change}%</num>",
      }),
    inscription: harmonyStatUpgrade('growthProtection', "Wild Growth's Protection"),
    resonance: harmonyStatStep('maxHP', "Remnant Cycle's Max Health", 4, {
        step: 0.02,
        tooltip: "Reduce <name>Remnant Cycle's Max Health</name> penalty by <num>2%</num>.",
      }),
  },
};

export const remnantPlateUV: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('pillarCreation', 1.75),
  stats: {
    defense: getClothingDefense('pillarCreation', 3.05),
  },
  buffs: [
    {
      buff: {
        ...remnantCycleBase,
        stats: {
          maxhp: {
            value: -0.16,
            stat: 'maxhp',
            upgradeKey: `maxHP`,
          },
          power: {
            value: 0.06,
            stat: 'power',
            upgradeKey: `powerBuff`,
          },
        },
      },
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  name: 'Remnant Plate U (V)',
  description:
    'Forged from the hardened scraps of disparate spirit beasts, this plate imparts cyclic traits on the user. The trace energies left from the materials used to forge this piece of armour constantly ebb and flow, almost as if trying to escape from the plate itself. Careful harnessing of this energy allows for the user to gain a variety of benefits.',
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'pillarCreation',
  upgradedFrom: remnantPlateSIV,
  upgradeHarmonies: remnantPlateSIV.upgradeHarmonies,
};

export const remnantPlates = [
  remnantPlate,
  remnantPlatePlus,
  remnantPlateIII,
  remnantPlateIIIPlus,
  remnantPlateIV,
  remnantPlateIVPlus,
  remnantPlateSIV,
  remnantPlateUV,
];
