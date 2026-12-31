import { Buff, expectedDefensePerSkin, expectedPowerPerMuscle, TalismanItem } from '../../../types';
import { getScaledStat } from '../../../util/entityUtils';
import { harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';
import rustedIcon from '../../../assets/item/talisman/rustedTalisman.png';
import refinedIcon from '../../../assets/item/talisman/refinedTalisman.png';
import refineII from '../../../assets/item/talisman/refinedTalismanII.png';
import refineIII from '../../../assets/item/talisman/refinedTalismanIII.png';
import refineIV from '../../../assets/item/talisman/refinedTalismanIV.png';
import refineV from '../../../assets/item/talisman/refinedTalismanV.png';
import refineVI from '../../../assets/item/talisman/refinedTalismanVI.png';

const refinedBaseHarmonies: TalismanItem['upgradeHarmonies'] = {
  alchemical: harmonyStatUpgrade('stats_defense', 'Armour'),
};

const refinedConstructHarmonies: TalismanItem['upgradeHarmonies'] = {
  alchemical: harmonyStatUpgrade('stats_defense', 'Armour'),
  resonance: harmonyStatUpgrade('barrierMit', 'Barrier Effectiveness', {
      tooltip:
        'Increase <name>Barrier Effectiveness</name> gained per stack by <num>{change}%</num>',
    }),
  inscription: harmonyStatUpgrade('maxbarrier', 'Max Barrier', {
      tooltip: 'Increase <name>Max Barrier</name> gained per stack by <num>{change}%</num>',
    }),
};

export const rustedTalisman: TalismanItem = {
  kind: 'talisman',
  combatStats: {
    power: Math.floor(getScaledStat('bodyForging', 'Early', expectedPowerPerMuscle) * 0.13),
    defense: Math.floor(getScaledStat('bodyForging', 'Early', expectedDefensePerSkin) * 0.11),
  },
  buffs: [],
  name: `Rusted Talisman`,
  description:
    'A rusted and aged talisman that eminates a faint aura of empowerment. For the longest time it has been passed around as a good luck charm amongst ignorant individuals believing it to grant respite from exhaustion, or help them build bodies of steel. While not far off, the true effects of this talisman have worn down to nearly nothing. With a practiced hand, restoration may be possible.',
  icon: rustedIcon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'mundane',
  valueTier: 0,
};

export const refinedTalisman: TalismanItem = {
  kind: 'talisman',
  combatStats: {
    power: Math.floor(getScaledStat('bodyForging', 'Early', expectedPowerPerMuscle) * 0.21),
    defense: Math.floor(getScaledStat('bodyForging', 'Early', expectedDefensePerSkin) * 0.17),
  },
  buffs: [],
  name: `Refined Talisman`,
  description:
    'A refined ancient talisman that gleams with a trace aura of empowerment. Passed around as a good luck charm amongst ignorant individuals believing it to grant respite from exhaustion, or help them build bodies of steel. The true effects of this talisman have been partially restored, once again beginning to shine as it did in the past. Continued refinement seems possible.',
  icon: refinedIcon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'bodyForging',
  upgradedFrom: rustedTalisman,
  valueTier: 0,
  minimumPotential: 2,
  upgradeHarmonies: refinedBaseHarmonies,
};

const moBuff: Buff = {
  name: 'Scattered Talisman Construct',
  icon: refineII,
  canStack: true,
  tooltip: `Each time you receive damage to your <num>health</num> gain a stack.<br>At the end of each round, if you have more than <num>1</num> stack, lose a stack.`,
  stats: {
    barrierMitigation: {
      value: 1,
      stat: undefined,
      scaling: 'stacks',
      upgradeKey: 'barrierMit',
      max: {
        value: 10,
        stat: undefined,
        upgradeKey: 'barrierMit',
      },
    },
    maxbarrier: {
      value: 0.01,
      stat: 'maxbarrier',
      scaling: `stacks`,
      upgradeKey: 'maxbarrier',
      max: {
        value: 0.1,
        stat: 'maxbarrier',
        upgradeKey: 'maxbarrier',
      },
    },
  },
  onRoundEffects: [
    {
      kind: 'add',
      condition: {
        kind: 'buff',
        mode: 'more',
        buff: 'self',
        count: 2,
      },
      amount: {
        value: -1,
        stat: undefined,
      },
    },
  ],
  triggeredBuffEffects: [
    {
      trigger: 'takeDamage',
      effects: [
        {
          kind: 'add',
          amount: {
            value: 1,
            stat: undefined,
          },
        },
      ],
    },
  ],
  stacks: 1,
};

export const refinedTalismanII: TalismanItem = {
  kind: 'talisman',
  combatStats: {
    power: Math.floor(getScaledStat('meridianOpening', 'Early', expectedPowerPerMuscle) * 0.2),
    defense: Math.floor(getScaledStat('meridianOpening', 'Early', expectedDefensePerSkin) * 0.18),
  },
  buffs: [
    {
      buff: moBuff,
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  name: `Refined Talisman (II)`,
  description:
    'A refined ancient talisman that eminates a faint aura of empowerment. Passed around as a good luck charm amongst ignorant individuals believing it to grant respite from exhaustion, or help them build bodies of steel. The true effects of this talisman have been moderately restored, shining with a hidden power. Continued refinement seems possible.',
  icon: refineII,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'meridianOpening',
  upgradedFrom: refinedTalisman,
  valueTier: 0,
  minimumPotential: 3,
  upgradeHarmonies: refinedConstructHarmonies,
};

const qcBuff: Buff = {
  name: 'Waking Talisman Construct',
  icon: refineIII,
  canStack: true,
  tooltip: `Each time you receive damage to your <num>health</num> gain a stack.<br>At the end of each round, if you have more than <num>1</num> stack, lose a stack.`,
  stats: {
    barrierMitigation: {
      value: 1,
      stat: undefined,
      scaling: 'stacks',
      upgradeKey: 'barrierMit',
      max: {
        value: 15,
        stat: undefined,
        upgradeKey: 'barrierMit',
      },
    },
    maxbarrier: {
      value: 0.01,
      stat: 'maxbarrier',
      scaling: `stacks`,
      upgradeKey: 'maxbarrier',
      max: {
        value: 0.15,
        stat: 'maxbarrier',
        upgradeKey: 'maxbarrier',
      },
    },
  },
  onRoundEffects: [
    {
      kind: 'add',
      condition: {
        kind: 'buff',
        mode: 'more',
        buff: 'self',
        count: 2,
      },
      amount: {
        value: -1,
        stat: undefined,
      },
    },
  ],
  triggeredBuffEffects: [
    {
      trigger: 'takeDamage',
      effects: [
        {
          kind: 'add',
          amount: {
            value: 1,
            stat: undefined,
          },
        },
      ],
    },
  ],
  stacks: 1,
};

export const refinedTalismanIII: TalismanItem = {
  kind: 'talisman',
  combatStats: {
    power: Math.floor(getScaledStat('qiCondensation', 'Early', expectedPowerPerMuscle) * 0.2),
    defense: Math.floor(getScaledStat('qiCondensation', 'Early', expectedDefensePerSkin) * 0.18),
  },
  buffs: [
    {
      buff: qcBuff,
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  name: `Refined Talisman (III)`,
  description:
    "A refined ancient talisman that shines with an aura of empowerment. Once passed around as a good luck charm amongst ignorant individuals who believed it to grant them bodies of steel. The true effects of this talisman have been largely restored, it's might hidden but more potent than ever before. Continued refinement seems possible.",
  icon: refineIII,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'qiCondensation',
  upgradedFrom: refinedTalismanII,
  valueTier: 0,
  minimumPotential: 4,
  upgradeHarmonies: refinedConstructHarmonies,
};

const cfBuff: Buff = {
  name: 'Weak Talisman Construct',
  icon: refineIV,
  canStack: true,
  tooltip: `Each time you receive damage to your <num>health</num> gain a stack.`,
  stats: {
    barrierMitigation: {
      value: 1,
      stat: undefined,
      scaling: 'stacks',
      upgradeKey: 'barrierMit',
      max: {
        value: 20,
        stat: undefined,
        upgradeKey: 'barrierMit',
      },
    },
    maxbarrier: {
      value: 0.01,
      stat: 'maxbarrier',
      scaling: `stacks`,
      upgradeKey: 'maxbarrier',
      max: {
        value: 0.2,
        stat: 'maxbarrier',
        upgradeKey: 'maxbarrier',
      },
    },
  },
  triggeredBuffEffects: [
    {
      trigger: 'takeDamage',
      effects: [
        {
          kind: 'add',
          amount: {
            value: 1,
            stat: undefined,
          },
        },
      ],
    },
  ],
  stacks: 1,
};

export const refinedTalismanIV: TalismanItem = {
  kind: 'talisman',
  combatStats: {
    power: Math.floor(getScaledStat('coreFormation', 'Early', expectedPowerPerMuscle) * 0.2),
    defense: Math.floor(getScaledStat('coreFormation', 'Early', expectedDefensePerSkin) * 0.18),
  },
  buffs: [
    {
      buff: cfBuff,
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  name: `Refined Talisman (IV)`,
  description:
    "A refined ancient talisman that hums with power, it's spirit awake and active enough to assist greatly in combat. Once passed around as a good luck charm amongst ignorant individuals who believed it to grant them bodies of steel. The effects of this talisman have been improved through a dedicated artisan's work, improving on an already fearsome design. Continued refinement seems possible.",
  icon: refineIV,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'coreFormation',
  upgradedFrom: refinedTalismanIII,
  valueTier: 0,
  minimumPotential: 5,
  upgradeHarmonies: refinedConstructHarmonies,
};

const pcBuff: Buff = {
  name: 'Spirit Talisman Construct',
  icon: refineV,
  canStack: true,
  tooltip: `Each time you receive damage to your <num>health</num> gain a stack.`,
  stats: {
    barrierMitigation: {
      value: 1.5,
      stat: undefined,
      scaling: 'stacks',
      upgradeKey: 'barrierMit',
      max: {
        value: 30,
        stat: undefined,
        upgradeKey: 'barrierMit',
      },
    },
    maxbarrier: {
      value: 0.015,
      stat: 'maxbarrier',
      scaling: `stacks`,
      upgradeKey: 'maxbarrier',
      max: {
        value: 0.3,
        stat: 'maxbarrier',
        upgradeKey: 'maxbarrier',
      },
    },
  },
  triggeredBuffEffects: [
    {
      trigger: 'takeDamage',
      effects: [
        {
          kind: 'add',
          amount: {
            value: 1,
            stat: undefined,
          },
        },
      ],
    },
  ],
  stacks: 1,
};

export const refinedTalismanV: TalismanItem = {
  kind: 'talisman',
  combatStats: {
    power: Math.floor(getScaledStat('pillarCreation', 'Early', expectedPowerPerMuscle) * 0.2),
    defense: Math.floor(getScaledStat('pillarCreation', 'Early', expectedDefensePerSkin) * 0.18),
  },
  buffs: [
    {
      buff: pcBuff,
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  name: `Refined Talisman (V)`,
  description:
    "A refined ancient talisman that has reserved it's energy, only to be revealed explosively when needed. Through constant refinement and improvements this talisman's spirit construct has been empowered to the point of hosting numerous abilites. Working in tandem with it's crafter, not many foes can overcome those protected by it's light. Continued refinement seems possible.",
  icon: refineV,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'pillarCreation',
  upgradedFrom: refinedTalismanIV,
  valueTier: 0,
  minimumPotential: 6,
  upgradeHarmonies: refinedConstructHarmonies,
};

const lfBuff: Buff = {
  name: 'Autonomous Spirit Talisman Construct',
  icon: refineVI,
  canStack: true,
  tooltip: `Each time you receive damage to your <num>health</num> gain a stack.`,
  stats: {
    barrierMitigation: {
      value: 2,
      stat: undefined,
      scaling: 'stacks',
      upgradeKey: 'barrierMit',
      max: {
        value: 45,
        stat: undefined,
        upgradeKey: 'barrierMit',
      },
    },
    maxbarrier: {
      value: 0.02,
      stat: 'maxbarrier',
      scaling: `stacks`,
      upgradeKey: 'maxbarrier',
      max: {
        value: 0.45,
        stat: 'maxbarrier',
        upgradeKey: 'maxbarrier',
      },
    },
  },
  triggeredBuffEffects: [
    {
      trigger: 'takeDamage',
      effects: [
        {
          kind: 'add',
          amount: {
            value: 1,
            stat: undefined,
          },
        },
      ],
    },
  ],
  stacks: 1,
};

export const refinedTalismanVI: TalismanItem = {
  kind: 'talisman',
  combatStats: {
    power: Math.floor(getScaledStat('lifeFlourishing', 'Early', expectedPowerPerMuscle) * 0.2),
    defense: Math.floor(getScaledStat('lifeFlourishing', 'Early', expectedDefensePerSkin) * 0.18),
  },
  buffs: [
    {
      buff: lfBuff,
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  name: `Refined Talisman (VI)`,
  description:
    "A refined ancient talisman that has reserved it's energy, only to be revealed explosively when needed. Through constant refinement and improvements this talisman's spirit construct has been empowered to the point of hosting numerous abilites. Working in tandem with it's crafter, not many foes can overcome those protected by it's light. Continued refinement seems possible.",
  icon: refineVI,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'lifeFlourishing',
  upgradedFrom: refinedTalismanV,
  valueTier: 0,
  minimumPotential: 7,
  upgradeHarmonies: refinedConstructHarmonies,
};

export const rustedTalismans = [
  rustedTalisman,
  refinedTalisman,
  refinedTalismanII,
  refinedTalismanIII,
  refinedTalismanIV,
  refinedTalismanV,
  refinedTalismanVI,
];
