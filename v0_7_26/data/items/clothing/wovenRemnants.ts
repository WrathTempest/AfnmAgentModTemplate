import { Buff, ClothingItem } from '../../../types';
import {
  harmonyStacksStep,
  harmonyStatStep,
  harmonyStatUpgrade,
} from '../../../util/harmonyUpgradeHelpers';
import { getClothingDefense } from '../../../util/entityUtils';
import { getClothingCharisma } from '../../../util/getClothingCharisma';
import {
  culminatingDestruction,
  endlessExpansePower,
  unsustainableRush,
} from '../../techniques/none/starObservers/starBuffs';
import icon from '../../../assets/item/clothing/wovenRemnant.png';

const remnantCycleBase: Buff = {
  name: 'Remnant Cycle',
  icon,
  canStack: true,
  tooltip: `Gain differing effects based on the current cycle:<br/>
        Cycle <num>1</num>: At the start of the round, gain <name>Culminating Destruction</name>.<br/>
        Cycle <num>2</num>: At the start of the round, gain <name>Endless Expanse's Power</name>.<br/>
        Cycle <num>3</num>: At the start of the round, gain <name>Unsustainable Rush</name>.<br/>
        Then, progress the cycle forward.`,
  stats: undefined,
  maxStacks: 3,
  onRoundStartEffects: [
    {
      kind: 'buffSelf',
      condition: {
        kind: 'buff',
        buff: 'self',
        mode: 'equal',
        count: 1,
      },
      buff: culminatingDestruction,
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
      buff: endlessExpansePower,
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
      buff: unsustainableRush,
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
        Cycle <num>1</num>: At the start of the round, gain <name>Culminating Destruction</name>.<br/>
        Cycle <num>2</num>: At the start of the round, gain <num>2</num> stacks of <name>Endless Expanse's Power</name>.<br/>
        Cycle <num>3</num>: At the start of the round, gain <name>Unsustainable Rush</name>.<br/>
        Then, progress the cycle forward.`,
  stats: undefined,
  maxStacks: 3,
  onRoundStartEffects: [
    {
      kind: 'buffSelf',
      condition: {
        kind: 'buff',
        buff: 'self',
        mode: 'equal',
        count: 1,
      },
      buff: culminatingDestruction,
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
      buff: endlessExpansePower,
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
      buff: unsustainableRush,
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
        Cycle <num>1</num>: At the start of the round, gain <name>Culminating Destruction</name>.<br/>
        Cycle <num>2</num>: At the start of the round, gain {roundStart.[1].amount} of <name>Endless Expanse's Power</name>.<br/>
        Cycle <num>3</num>: At the start of the round, gain <name>Unsustainable Rush</name>.<br/>
        Then, progress the cycle forward.`,
  stats: undefined,
  maxStacks: 3,
  onRoundStartEffects: [
    {
      kind: 'buffSelf',
      condition: {
        kind: 'buff',
        buff: 'self',
        mode: 'equal',
        count: 1,
      },
      buff: culminatingDestruction,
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
      buff: endlessExpansePower,
      amount: {
        value: 3,
        stat: undefined,
        upgradeKey: `powerStacks`,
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
      buff: unsustainableRush,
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

export const wovenRemnant: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('meridianOpening', 1.1),
  stats: {
    defense: getClothingDefense('meridianOpening', 0.5),
    barrierMitigation: 5,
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
  name: 'Woven Remnant',
  description:
    'Carefully woven fur and hides from disparate spirit beasts give this robe a dignified but understated appearance. What it lacks in defensive properties it more than makes up with fiercely empowering abilities. Trace otherworldly aura is guided along complex designs allowing that energy to be directly imparted on the user, with minimal cooldowns between each use. Research into the uses and effects of this energy are constantly undergone, hoping to elevate equipment such as this to a level with truly shocking control and power.',
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'meridianOpening',
};

export const wovenRemnantPlus: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('meridianOpening', 1.5),
  stats: {
    defense: getClothingDefense('meridianOpening', 0.5),
    barrierMitigation: 7,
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
  name: 'Woven Remnant+',
  description:
    'Carefully woven fur and hides from disparate spirit beasts give this robe a dignified but understated appearance. What it lacks in defensive properties it more than makes up with fiercely empowering abilities. Trace otherworldly aura is guided along complex designs allowing that energy to be directly imparted on the user, with minimal cooldowns between each use. Research into the uses and effects of this energy are constantly undergone, hoping to elevate equipment such as this to a level with truly shocking control and power.',
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'meridianOpening',
};

export const wovenRemnantIII: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('qiCondensation', 1.1),
  stats: {
    defense: getClothingDefense('qiCondensation', 0.5),
    barrierMitigation: 5,
  },
  buffs: [
    {
      buff: {
        ...remnantCycleBase,
        stats: {
          maxhp: {
            value: -0.08,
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
  name: 'Woven Remnant (III)',
  description:
    'Carefully woven fur and hides from disparate spirit beasts give this robe a dignified but understated appearance. What it lacks in defensive properties it more than makes up with fiercely empowering abilities. Trace otherworldly aura is guided along complex designs allowing that energy to be directly imparted on the user, with minimal cooldowns between each use. Research into the uses and effects of this energy are constantly undergone, hoping to elevate equipment such as this to a level with truly shocking control and power.',
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'qiCondensation',
};

export const wovenRemnantIIIPlus: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('qiCondensation', 1.5),
  stats: {
    defense: getClothingDefense('qiCondensation', 0.5),
    barrierMitigation: 7,
  },
  buffs: [
    {
      buff: {
        ...remnantCycleBasePlus,
        stats: {
          maxhp: {
            value: -0.08,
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
  name: 'Woven Remnant+ (III)',
  description:
    'Carefully woven fur and hides from disparate spirit beasts give this robe a dignified but understated appearance. What it lacks in defensive properties it more than makes up with fiercely empowering abilities. Trace otherworldly aura is guided along complex designs allowing that energy to be directly imparted on the user, with minimal cooldowns between each use. Research into the uses and effects of this energy are constantly undergone, hoping to elevate equipment such as this to a level with truly shocking control and power.',
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'qiCondensation',
};

export const wovenRemnantIV: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('coreFormation', 1.1),
  stats: {
    defense: getClothingDefense('coreFormation', 0.5),
    barrierMitigation: 5,
  },
  buffs: [
    {
      buff: {
        ...remnantCycleBase,
        stats: {
          maxhp: {
            value: -0.06,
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
  name: 'Woven Remnant (IV)',
  description:
    'Carefully woven fur and hides from disparate spirit beasts give this robe a dignified but understated appearance. What it lacks in defensive properties it more than makes up with fiercely empowering abilities. Trace otherworldly aura is guided along complex designs allowing that energy to be directly imparted on the user, with minimal cooldowns between each use. Research into the uses and effects of this energy are constantly undergone, hoping to elevate equipment such as this to a level with truly shocking control and power.',
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'coreFormation',
};

export const wovenRemnantIVPlus: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('coreFormation', 1.5),
  stats: {
    defense: getClothingDefense('coreFormation', 0.5),
    barrierMitigation: 7,
  },
  buffs: [
    {
      buff: {
        ...remnantCycleBasePlus,
        stats: {
          maxhp: {
            value: -0.06,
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
  name: 'Woven Remnant+ (IV)',
  description:
    'Carefully woven fur and hides from disparate spirit beasts give this robe a dignified but understated appearance. What it lacks in defensive properties it more than makes up with fiercely empowering abilities. Trace otherworldly aura is guided along complex designs allowing that energy to be directly imparted on the user, with minimal cooldowns between each use. Research into the uses and effects of this energy are constantly undergone, hoping to elevate equipment such as this to a level with truly shocking control and power.',
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'coreFormation',
};

export const wovenRemnantSIV: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('coreFormation', 1.9),
  stats: {
    defense: getClothingDefense('coreFormation', 0.5),
    barrierMitigation: 9,
  },
  buffs: [
    {
      buff: {
        ...remnantCycleBaseS,
        stats: {
          maxhp: {
            value: -0.06,
            stat: 'maxhp',
            upgradeKey: `maxHP`,
          },
        },
      },
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  name: 'Woven Remnant S (IV)',
  description:
    'Carefully woven fur and hides from disparate spirit beasts give this robe a dignified but understated appearance. What it lacks in defensive properties it more than makes up with fiercely empowering abilities. Trace otherworldly aura is guided along complex designs allowing that energy to be directly imparted on the user, with minimal cooldowns between each use. Research into the uses and effects of this energy are constantly undergone, hoping to elevate equipment such as this to a level with truly shocking control and power.',
  icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'coreFormation',
  upgradeHarmonies: {
    forge: harmonyStatStep('maxHP', 'Max Health', 6, {
        step: 0.01,
        tooltip: 'Reduce max health penalty by <num>1%</num>',
      }),
    alchemical: harmonyStatUpgrade('rushPower', "Unsustainable Rush's", {
        tooltip: "Increase <name>Unsustainable Rush's</name> power by <num>{change}%</num>",
      }),
    inscription: harmonyStatUpgrade('endlessPowerMax', "Endless Expanse's Power", {
        tooltip:
          "Increase <name>Endless Expanse's Power</name> maximum power by <num>{change}%</num>",
      }),
    resonance: harmonyStacksStep('powerStacks', "Endless Expanse's Power", 6),
  },
};

export const wovenRemnantUV: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('pillarCreation', 1.9),
  stats: {
    defense: getClothingDefense('pillarCreation', 0.5),
    barrierMitigation: 10,
  },
  buffs: [
    {
      buff: {
        ...remnantCycleBaseS,
        stats: {
          maxhp: {
            value: -0.04,
            stat: 'maxhp',
            upgradeKey: `maxHP`,
          },
        },
      },
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  name: 'Woven Remnant U (V)',
  description:
    'Carefully woven fur and hides from disparate spirit beasts give this robe a dignified but understated appearance. What it lacks in defensive properties it more than makes up with fiercely empowering abilities. Trace otherworldly aura is guided along complex designs allowing that energy to be directly imparted on the user, with minimal cooldowns between each use. Research into the uses and effects of this energy are constantly undergone, hoping to elevate equipment such as this to a level with truly shocking control and power.',
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'pillarCreation',
  upgradedFrom: wovenRemnantSIV,
  upgradeHarmonies: wovenRemnantSIV.upgradeHarmonies,
};

export const wovenRemnants = [
  wovenRemnant,
  wovenRemnantPlus,
  wovenRemnantIII,
  wovenRemnantIIIPlus,
  wovenRemnantIV,
  wovenRemnantIVPlus,
  wovenRemnantSIV,
  wovenRemnantUV,
];
