import { Buff, ClothingItem } from '../../../types';
import { harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';
import { getClothingDefense } from '../../../util/entityUtils';
import { getClothingCharisma } from '../../../util/getClothingCharisma';
import {
  controlledRevitalize,
  lifeBestowal,
  slowAssimilation,
} from '../../techniques/none/starObservers/starBuffs';
import icon from '../../../assets/item/clothing/skydrawnRemnant.png';

const remnantCycleBase: Buff = {
  name: 'Remnant Cycle',
  icon,
  canStack: true,
  tooltip: `Gain differing effects based on the current cycle:<br/>
        Cycle <num>1</num>: At the start of the round, gain <name>Slow Assimilation</name>.<br/>
        Cycle <num>2</num>: At the start of the round, gain <name>Life Bestowal</name>.<br/>
        Cycle <num>3</num>: At the start of the round, gain <name>Controlled Revitalize</name>.<br/>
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
      buff: slowAssimilation,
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
      buff: lifeBestowal,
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
      buff: controlledRevitalize,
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
        Cycle <num>1</num>: At the start of the round, gain <name>Slow Assimilation</name>.<br/>
        Cycle <num>2</num>: At the start of the round, gain <num>2</num> stacks of <name>Life Bestowal</name>.<br/>
        Cycle <num>3</num>: At the start of the round, gain <name>Controlled Revitalize</name>.<br/>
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
      buff: slowAssimilation,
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
      buff: lifeBestowal,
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
      buff: controlledRevitalize,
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
        Cycle <num>1</num>: At the start of the round, gain <name>Slow Assimilation</name>.<br/>
        Cycle <num>2</num>: At the start of the round, gain <num>3</num> stacks of <name>Life Bestowal</name>.<br/>
        Cycle <num>3</num>: At the start of the round, gain <name>Controlled Revitalize</name>.<br/>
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
      buff: slowAssimilation,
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
      buff: lifeBestowal,
      amount: {
        value: 3,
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
      buff: controlledRevitalize,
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

export const skydrawnRemnant: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('meridianOpening', 1.6),
  stats: {
    defense: getClothingDefense('meridianOpening', 1.1),
  },
  buffs: [
    {
      buff: {
        ...remnantCycleBase,
        stats: {
          weakness: {
            value: 5,
            stat: undefined,
          },
          vulnerability: {
            value: 5,
            stat: undefined,
          },
        },
      },
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  name: 'Skydrawing Remnant',
  description:
    "The remnant fragments that make up this robe are placed in delicately decided locations, allowing the energies to flow in a near perfect order. This order results in that energy constantly releasing healing waves and life force empowerment over time, as if that energy were trying to maintain itself. While little is still known of the exact source these energies are derived, the one constant amongst all similar pieces show that it can be guided, almost 'tricked', into outputting desired results.",
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'meridianOpening',
};

export const skydrawnRemnantPlus: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('meridianOpening', 1.85),
  stats: {
    defense: getClothingDefense('meridianOpening', 1.35),
  },
  buffs: [
    {
      buff: {
        ...remnantCycleBasePlus,
        stats: {
          weakness: {
            value: 5,
            stat: undefined,
          },
          vulnerability: {
            value: 5,
            stat: undefined,
          },
        },
      },
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  name: 'Skydrawing Remnant+',
  description:
    "The remnant fragments that make up this robe are placed in delicately decided locations, allowing the energies to flow in a near perfect order. This order results in that energy constantly releasing healing waves and life force empowerment over time, as if that energy were trying to maintain itself. While little is still known of the exact source these energies are derived, the one constant amongst all similar pieces show that it can be guided, almost 'tricked', into outputting desired results.",
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'meridianOpening',
};

export const skydrawnRemnantIII: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('qiCondensation', 1.6),
  stats: {
    defense: getClothingDefense('qiCondensation', 1.1),
  },
  buffs: [
    {
      buff: {
        ...remnantCycleBase,
        stats: {
          weakness: {
            value: 4,
            stat: undefined,
          },
          vulnerability: {
            value: 6,
            stat: undefined,
          },
        },
      },
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  name: 'Skydrawing Remnant (III)',
  description:
    "The remnant fragments that make up this robe are placed in delicately decided locations, allowing the energies to flow in a near perfect order. This order results in that energy constantly releasing healing waves and life force empowerment over time, as if that energy were trying to maintain itself. While little is still known of the exact source these energies are derived, the one constant amongst all similar pieces show that it can be guided, almost 'tricked', into outputting desired results.",
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'qiCondensation',
};

export const skydrawnRemnantIIIPlus: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('qiCondensation', 1.85),
  stats: {
    defense: getClothingDefense('qiCondensation', 1.35),
  },
  buffs: [
    {
      buff: {
        ...remnantCycleBasePlus,
        stats: {
          weakness: {
            value: 4,
            stat: undefined,
          },
          vulnerability: {
            value: 6,
            stat: undefined,
          },
        },
      },
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  name: 'Skydrawing Remnant+ (III)',
  description:
    "The remnant fragments that make up this robe are placed in delicately decided locations, allowing the energies to flow in a near perfect order. This order results in that energy constantly releasing healing waves and life force empowerment over time, as if that energy were trying to maintain itself. While little is still known of the exact source these energies are derived, the one constant amongst all similar pieces show that it can be guided, almost 'tricked', into outputting desired results.",
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'qiCondensation',
};

export const skydrawnRemnantIV: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('coreFormation', 1.6),
  stats: {
    defense: getClothingDefense('coreFormation', 1.1),
  },
  buffs: [
    {
      buff: {
        ...remnantCycleBase,
        stats: {
          weakness: {
            value: 3,
            stat: undefined,
          },
          vulnerability: {
            value: 7,
            stat: undefined,
          },
        },
      },
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  name: 'Skydrawing Remnant (IV)',
  description:
    "The remnant fragments that make up this robe are placed in delicately decided locations, allowing the energies to flow in a near perfect order. This order results in that energy constantly releasing healing waves and life force empowerment over time, as if that energy were trying to maintain itself. While little is still known of the exact source these energies are derived, the one constant amongst all similar pieces show that it can be guided, almost 'tricked', into outputting desired results.",
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'coreFormation',
};

export const skydrawnRemnantIVPlus: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('coreFormation', 1.85),
  stats: {
    defense: getClothingDefense('coreFormation', 1.35),
  },
  buffs: [
    {
      buff: {
        ...remnantCycleBasePlus,
        stats: {
          weakness: {
            value: 3,
            stat: undefined,
          },
          vulnerability: {
            value: 7,
            stat: undefined,
          },
        },
      },
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  name: 'Skydrawing Remnant+ (IV)',
  description:
    "The remnant fragments that make up this robe are placed in delicately decided locations, allowing the energies to flow in a near perfect order. This order results in that energy constantly releasing healing waves and life force empowerment over time, as if that energy were trying to maintain itself. While little is still known of the exact source these energies are derived, the one constant amongst all similar pieces show that it can be guided, almost 'tricked', into outputting desired results.",
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'coreFormation',
};

export const skydrawnRemnantIVS: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('coreFormation', 2),
  stats: {
    defense: getClothingDefense('coreFormation', 1.53),
  },
  buffs: [
    {
      buff: {
        ...remnantCycleBaseS,
        stats: {
          weakness: {
            value: 3,
            stat: undefined,
            upgradeKey: 'weakness',
          },
          vulnerability: {
            value: 7,
            stat: undefined,
            upgradeKey: 'vulnerability',
          },
        },
      },
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  name: 'Skydrawing Remnant S (IV)',
  description:
    "The remnant fragments that make up this robe are placed in delicately decided locations, allowing the energies to flow in a near perfect order. This order results in that energy constantly releasing healing waves and life force empowerment over time, as if that energy were trying to maintain itself. While little is still known of the exact source these energies are derived, the one constant amongst all similar pieces show that it can be guided, almost 'tricked', into outputting desired results.",
  icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'coreFormation',
  upgradeHarmonies: {
    forge: harmonyStatUpgrade('weakness', 'Weakness', {
        percent: -20,
        tooltip: 'Reduce the <name>Weakness</name> penalty by <num>{change}%</num>',
      }),
    alchemical: harmonyStatUpgrade('vulnerability', 'Vulnerability', {
        percent: -20,
        tooltip: 'Reduce the <name>Vulnerability</name> penalty by <num>{change}%</num>',
      }),
    enhancingEcho: harmonyStatUpgrade('maxHpHeal', "Life Bestowal's", {
        tooltip: 'Increase the health <name>Life Bestowal</name> restores by <num>{change}%</num>',
      }),
    inscription: harmonyStatUpgrade('lifeMaxHp', "Life Bestowal's", {
        tooltip: "Increase <name>Life Bestowal's</name> maximum by <num>{change}%</num>",
      }),
    resonance: harmonyStatUpgrade('assimilateHeal', "Slow Assimilation's", {
        tooltip: `Increase <name>Slow Assimilation\'s</name> heal by <num>{change}%</num>`,
      }),
  },
};

export const skydrawnRemnantUV: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('pillarCreation', 2.11),
  stats: {
    defense: getClothingDefense('pillarCreation', 1.69),
  },
  buffs: [
    {
      buff: {
        ...remnantCycleBase,
        stats: {
          weakness: {
            value: 2,
            stat: undefined,
            upgradeKey: 'weakness',
          },
          vulnerability: {
            value: 8,
            stat: undefined,
            upgradeKey: 'vulnerability',
          },
        },
      },
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  name: 'Skydrawing Remnant U (V)',
  description:
    "The remnant fragments that make up this robe are placed in delicately decided locations, allowing the energies to flow in a near perfect order. This order results in that energy constantly releasing healing waves and life force empowerment over time, as if that energy were trying to maintain itself. While little is still known of the exact source these energies are derived, the one constant amongst all similar pieces show that it can be guided, almost 'tricked', into outputting desired results.",
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'pillarCreation',
  upgradedFrom: skydrawnRemnantIVS,
  upgradeHarmonies: skydrawnRemnantIVS.upgradeHarmonies,
};

export const skydrawnRemnants = [
  skydrawnRemnant,
  skydrawnRemnantPlus,
  skydrawnRemnantIII,
  skydrawnRemnantIIIPlus,
  skydrawnRemnantIV,
  skydrawnRemnantIVPlus,
  skydrawnRemnantIVS,
  skydrawnRemnantUV,
];
