import { getFlatHealth, getVitalityMultiplier } from '../../../util/battleLengthToTTK';
import { Buff, ClothingItem } from '../../../types';
import { getClothingDefense } from '../../../util/entityUtils';
import { getClothingCharisma } from '../../../util/getClothingCharisma';
import { harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';
import tatteredIcon from '../../../assets/item/clothing/tatteredPlateMail.png';
import refinedIcon from '../../../assets/item/clothing/refinedPlateMail.png';
import refineII from '../../../assets/item/clothing/refinedArmorII.png';
import refineIII from '../../../assets/item/clothing/refinedArmorIII.png';
import refineIV from '../../../assets/item/clothing/refinedArmorIV.png';
import refineV from '../../../assets/item/clothing/refinedArmorV.png';
import refineVI from '../../../assets/item/clothing/refinedArmorVI.png';

const refinedBaseHarmonies: ClothingItem['upgradeHarmonies'] = {
  resonance: harmonyStatUpgrade('stats_maxhp', 'Max Health'),
};

const refinedHealHarmonies: ClothingItem['upgradeHarmonies'] = {
  ...refinedBaseHarmonies,
  inscription: harmonyStatUpgrade('constructHeal', 'Construct Healing', { percent: 10 }),
};

const refinedProtectionHarmonies: ClothingItem['upgradeHarmonies'] = {
  ...refinedHealHarmonies,
  eccentricDecree: harmonyStatUpgrade('constructProtection', 'Armour Construct Protection'),
};

export const tatteredPlateMail: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('bodyForging', 0.45),
  stats: {
    maxhp: Math.floor(getFlatHealth('bodyForging', 'Early') * 0.11),
    defense: getClothingDefense('bodyForging', 0.93),
    barrierMitigation: 2,
  },
  name: 'Tattered Plate Mail',
  description:
    "This decrepit combination of plating provides just enough protection to still be called armour. This piece has seen far more than its fair share of combat and it's condition leaves much to be desired. The base designs have been used for decades in the surrounding villages during beast attacks so, with a practiced hand, restoration may be possible.",
  icon: tatteredIcon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'mundane',
  valueTier: 0,
};

export const refinedPlateMail: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('bodyForging', 0.65),
  stats: {
    maxhp: Math.floor(getFlatHealth('bodyForging', 'Early') * 0.31),
    defense: getClothingDefense('bodyForging', 1.46),
    barrierMitigation: 7,
  },
  name: 'Refined Plate Mail',
  description:
    'A restored set of armour plating that has been tempered by its fair share of combat. Recently repaired thanks to referencing the base designs that have been used for decades in the surrounding villages. Continued refinement seems possible.',
  icon: refinedIcon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'bodyForging',
  upgradedFrom: tatteredPlateMail,
  valueTier: 0,
  minimumPotential: 2,
  upgradeHarmonies: refinedBaseHarmonies,
};

const moBuff: Buff = {
  name: 'Scattered Armour Construct',
  icon: refineII,
  canStack: false,
  stats: undefined,
  tooltip: `Each time you receive <name>Normal Damage</name> to your <num>health</num>, restore {heal.amount} health.`,
  triggeredBuffEffects: [
    {
      trigger: 'takeDamage-normal',
      effects: [
        {
          kind: 'heal',
          amount: {
            value: Math.floor(1500 * getVitalityMultiplier('meridianOpening', 'Early')),
            stat: undefined,
            upgradeKey: 'constructHeal',
          },
        },
      ],
    },
  ],
  stacks: 1,
};

export const refinedPlateMailII: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('meridianOpening', 0.65),
  stats: {
    maxhp: Math.floor(getFlatHealth('meridianOpening', 'Early') * 0.31),
    defense: getClothingDefense('meridianOpening', 1.46),
    barrierMitigation: 8,
  },
  name: 'Refined Plate Mail (II)',
  description:
    'A restored set of armour plating that has been tempered by its fair share of combat. Recently improved to a stunning level, improving on the base designs that have been used for decades in the surrounding villages. Continued refinement seems possible.',
  icon: refineII,
  buffs: [
    {
      buff: moBuff,
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  stacks: 1,
  rarity: 'incandescent',
  realm: 'meridianOpening',
  upgradedFrom: refinedPlateMail,
  valueTier: 0,
  minimumPotential: 3,
  upgradeHarmonies: refinedHealHarmonies,
};

const qcBuff: Buff = {
  name: 'Waking Armour Construct',
  icon: refineIII,
  canStack: false,
  stats: undefined,
  tooltip: `Each time you receive <name>Normal Damage</name> to your <num>health</num>, restore {heal.amount} health.`,
  triggeredBuffEffects: [
    {
      trigger: 'takeDamage-normal',
      effects: [
        {
          kind: 'heal',
          amount: {
            value: Math.floor(2500 * getVitalityMultiplier('qiCondensation', 'Early')),
            stat: undefined,
            upgradeKey: 'constructHeal',
          },
        },
      ],
    },
  ],
  stacks: 1,
};

export const refinedPlateMailIII: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('qiCondensation', 0.65),
  stats: {
    maxhp: Math.floor(getFlatHealth('qiCondensation', 'Early') * 0.31),
    defense: getClothingDefense('qiCondensation', 1.46),
    barrierMitigation: 9,
  },
  name: 'Refined Plate Mail (III)',
  description:
    'A restored set of armour plating that has been tempered by its fair share of combat. Restored and improved to become a far cry from anything villagers could ever hope to utilize. A profoundly skilled artisan has made this piece into a truly terrifying set of armour. Continued refinement seems possible.',
  icon: refineIII,
  buffs: [
    {
      buff: qcBuff,
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  stacks: 1,
  rarity: 'incandescent',
  realm: 'qiCondensation',
  upgradedFrom: refinedPlateMailII,
  valueTier: 0,
  minimumPotential: 4,
  upgradeHarmonies: refinedHealHarmonies,
};

const cfBuff: Buff = {
  name: 'Weak Armour Construct',
  icon: refineIV,
  canStack: true,
  stats: {
    protection: {
      value: 1,
      stat: undefined,
      scaling: 'stacks',
      upgradeKey: 'constructProtection',
      max: {
        value: 15,
        stat: undefined,
      },
    },
  },
  tooltip: `Each time you receive <name>Normal Damage</name> to your <num>health</num>, restore {heal.amount} health and gain a stack.<br>At the end of each round, if you have more than <num>1</num> stack, lose a stack.`,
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
      trigger: 'takeDamage-normal',
      effects: [
        {
          kind: 'add',
          amount: {
            value: 1,
            stat: undefined,
          },
        },
        {
          kind: 'heal',
          amount: {
            value: Math.floor(5000 * getVitalityMultiplier('coreFormation', 'Early')),
            stat: undefined,
            upgradeKey: 'constructHeal',
          },
        },
      ],
    },
  ],
  stacks: 1,
};

export const refinedPlateMailIV: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('coreFormation', 0.65),
  stats: {
    maxhp: Math.floor(getFlatHealth('coreFormation', 'Early') * 0.31),
    defense: getClothingDefense('coreFormation', 1.46),
    barrierMitigation: 10,
  },
  name: 'Refined Plate Mail (IV)',
  description:
    "A restored set of armour plating that has been tempered by its fair share of combat. This armour plating has been recast and remoulded with first class resources making it hold barely a shadow of it's origins. A profoundly skilled artisan has made this piece into a truly terrifying set of armour. Continued refinement seems possible.",
  icon: refineIV,
  buffs: [
    {
      buff: cfBuff,
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  stacks: 1,
  rarity: 'incandescent',
  realm: 'coreFormation',
  upgradedFrom: refinedPlateMailIII,
  valueTier: 0,
  minimumPotential: 5,
  upgradeHarmonies: refinedProtectionHarmonies,
};

const pcBuff: Buff = {
  name: 'Spirit Armour Construct',
  icon: refineV,
  canStack: true,
  stats: {
    protection: {
      value: 2,
      stat: undefined,
      scaling: 'stacks',
      upgradeKey: 'constructProtection',
      max: {
        value: 30,
        stat: undefined,
      },
    },
  },
  tooltip: `Each time you receive <name>Normal Damage</name> to your <num>health</num>, restore {heal.amount} health and gain a stack.<br>At the end of each round, if you have more than <num>1</num> stack, lose a stack.`,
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
      trigger: 'takeDamage-normal',
      effects: [
        {
          kind: 'add',
          amount: {
            value: 1,
            stat: undefined,
          },
        },
        {
          kind: 'heal',
          amount: {
            value: Math.floor(7500 * getVitalityMultiplier('pillarCreation', 'Early')),
            stat: undefined,
            upgradeKey: 'constructHeal',
          },
        },
      ],
    },
  ],
  stacks: 1,
};

export const refinedPlateMailV: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('pillarCreation', 0.65),
  stats: {
    maxhp: Math.floor(getFlatHealth('pillarCreation', 'Early') * 0.31),
    defense: getClothingDefense('pillarCreation', 1.46),
    barrierMitigation: 11,
  },
  name: 'Refined Plate Mail (V)',
  description:
    "A well treasured and cared for set of armour plating. Through constant and continuous dedication this armour plating has developed a spirit construct that is fiercely loyal to it's crafter. Infused with materials barely seen in any faction and maintained with the utmost of care. Continued refinement seems possible.",
  icon: refineV,
  buffs: [
    {
      buff: pcBuff,
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  stacks: 1,
  rarity: 'incandescent',
  realm: 'pillarCreation',
  upgradedFrom: refinedPlateMailIV,
  valueTier: 0,
  minimumPotential: 6,
  upgradeHarmonies: refinedProtectionHarmonies,
};

const lfBuff: Buff = {
  name: 'Autonomous Spirit Armour Construct',
  icon: refineVI,
  canStack: true,
  stats: {
    protection: {
      value: 3,
      stat: undefined,
      scaling: 'stacks',
      upgradeKey: 'constructProtection',
      max: {
        value: 45,
        stat: undefined,
      },
    },
  },
  tooltip: `Each time you receive <name>Normal Damage</name> to your <num>health</num>, restore {heal.amount} health and gain a stack.<br>At the end of each round, if you have more than <num>1</num> stack, lose a stack.`,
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
      trigger: 'takeDamage-normal',
      effects: [
        {
          kind: 'add',
          amount: {
            value: 1,
            stat: undefined,
          },
        },
        {
          kind: 'heal',
          amount: {
            value: Math.floor(8750 * getVitalityMultiplier('lifeFlourishing', 'Early')),
            stat: undefined,
            upgradeKey: 'constructHeal',
          },
        },
      ],
    },
  ],
  stacks: 1,
};

export const refinedPlateMailVI: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('lifeFlourishing', 0.65),
  stats: {
    maxhp: Math.floor(getFlatHealth('lifeFlourishing', 'Early') * 0.31),
    defense: getClothingDefense('lifeFlourishing', 1.46),
    barrierMitigation: 12,
  },
  name: 'Refined Plate Mail (VI)',
  description:
    "A well treasured and cared for set of armour plating. Through constant and continuous dedication this armour plating has developed a spirit construct that is fiercely loyal to it's crafter. Infused with materials barely seen in any faction and maintained with the utmost of care. Continued refinement seems possible.",
  icon: refineVI,
  buffs: [
    {
      buff: lfBuff,
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  stacks: 1,
  rarity: 'incandescent',
  realm: 'lifeFlourishing',
  upgradedFrom: refinedPlateMailV,
  valueTier: 0,
  minimumPotential: 7,
  upgradeHarmonies: refinedProtectionHarmonies,
};

export const tatteredPlates = [
  tatteredPlateMail,
  refinedPlateMail,
  refinedPlateMailII,
  refinedPlateMailIII,
  refinedPlateMailIV,
  refinedPlateMailV,
  refinedPlateMailVI,
];
