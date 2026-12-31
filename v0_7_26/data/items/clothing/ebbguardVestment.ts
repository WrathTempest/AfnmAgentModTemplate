import { Buff, ClothingItem } from '../../../types';
import { harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';
import { getClothingDefense } from '../../../util/entityUtils';
import { getClothingCharisma } from '../../../util/getClothingCharisma';
import icon from '../../../assets/item/clothing/ebbguardVestment.png';
import shieldIcon from '../../../assets/blessing/burstShield.png';
import buffIcon from '../../../assets/blessing/disruptionWave.png';

const empowermentBuff: Buff = {
  name: 'Ebbguard Empowerment',
  icon: buffIcon,
  tooltip: `Removed if health falls below <num>65%</num>`,
  canStack: false,
  stats: {
    power: {
      value: 0.2,
      stat: 'power',
    },
  },
  beforeTechniqueEffects: [
    {
      kind: 'negate',
      condition: {
        kind: 'hp',
        mode: 'less',
        percentage: 65,
      },
    },
  ],
  stacks: 1,
};

const defensiveBuff: Buff = {
  name: 'Ebbguard Shielding',
  icon: shieldIcon,
  canStack: false,
  tooltip: `Removed if health is restored to above <num>65%</num>`,
  stats: {
    protection: {
      value: 20,
      stat: undefined,
    },
  },
  beforeTechniqueEffects: [
    {
      kind: 'negate',
      condition: {
        kind: 'hp',
        mode: 'more',
        percentage: 65,
      },
    },
  ],
  stacks: 1,
};

const vestmentBuff: Buff = {
  name: 'Ebbguard',
  icon,
  canStack: false,
  stats: undefined,
  tooltip: `If health is greater than <num>65%</num> gain <name>Ebbguard Empowerment</name>.<br>If health is below <num>65%</num> gain <name>Ebbguard Shielding</name>.`,
  beforeTechniqueEffects: [
    {
      kind: 'buffSelf',
      buff: empowermentBuff,
      amount: {
        value: 1,
        stat: undefined,
      },
      condition: {
        kind: 'hp',
        mode: 'more',
        percentage: 65,
      },
    },
    {
      kind: 'buffSelf',
      buff: defensiveBuff,
      amount: {
        value: 1,
        stat: undefined,
      },
      condition: {
        kind: 'hp',
        mode: 'less',
        percentage: 65,
      },
    },
  ],
  stacks: 1,
};

export const ebbguardVestment: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('pillarCreation', 0.65),
  stats: {
    defense: getClothingDefense('pillarCreation', 0.5),
    critchance: 2,
  },
  buffs: [
    {
      buff: vestmentBuff,
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  name: 'Ebbguard Vestment',
  description:
    "Pelts and furs of fallen beasts, their hides still dense with accumulated power, turned a failed robe design into something of legendary make. Originally the recipe was scribbled by a wandering apprentice on a whim, shelved when it produced nothing of worth. The inclusion of ultra-rare materials changed that. The piece surged to the pinnacle of some noble households' collections, yet those components surface so rarely on the open market that its use remains disappointingly low.",
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'pillarCreation',
};

export const ebbguardVestmentPlus: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('pillarCreation', 0.8),
  stats: {
    defense: getClothingDefense('pillarCreation', 0.5),
    critchance: 4,
  },
  buffs: [
    {
      buff: vestmentBuff,
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  name: 'Ebbguard Vestment+',
  description:
    "Pelts and furs of fallen beasts, their hides still dense with accumulated power, turned a failed robe design into something of legendary make. Originally the recipe was scribbled by a wandering apprentice on a whim, shelved when it produced nothing of worth. The inclusion of ultra-rare materials changed that. The piece surged to the pinnacle of some noble households' collections, yet those components surface so rarely on the open market that its use remains disappointingly low.",
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'pillarCreation',
};

export const ebbguardVestmentS: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('pillarCreation', 0.95),
  stats: {
    defense: getClothingDefense('pillarCreation', 0.5),
    critchance: 5,
  },
  buffs: [
    {
      buff: vestmentBuff,
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  name: 'Ebbguard Vestment S',
  description:
    "Pelts and furs of fallen beasts, their hides still dense with accumulated power, turned a failed robe design into something of legendary make. Originally the recipe was scribbled by a wandering apprentice on a whim, shelved when it produced nothing of worth. The inclusion of ultra-rare materials changed that. The piece surged to the pinnacle of some noble households' collections, yet those components surface so rarely on the open market that its use remains disappointingly low.",
  icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'pillarCreation',
  upgradeHarmonies: {
    alchemical: harmonyStatUpgrade('stats_critchance', 'Crit Chance', { percent: 10 }),
    enhancingEcho: harmonyStatUpgrade('stats_charisma', 'Charisma'),
  },
};

export const ebbguardVestmentUVI: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('lifeFlourishing', 0.95),
  stats: {
    defense: getClothingDefense('lifeFlourishing', 0.5),
    critchance: 6,
  },
  buffs: [
    {
      buff: vestmentBuff,
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  name: 'Ebbguard Vestment U (VI)',
  description:
    "Pelts and furs of fallen beasts, their hides still dense with accumulated power, turned a failed robe design into something of legendary make. Originally the recipe was scribbled by a wandering apprentice on a whim, shelved when it produced nothing of worth. The inclusion of ultra-rare materials changed that. The piece surged to the pinnacle of some noble households' collections, yet those components surface so rarely on the open market that its use remains disappointingly low.",
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'lifeFlourishing',
  upgradedFrom: ebbguardVestmentS,
  upgradeHarmonies: ebbguardVestmentS.upgradeHarmonies,
};

export const ebbguardVestments = [
  ebbguardVestment,
  ebbguardVestmentPlus,
  ebbguardVestmentS,
  ebbguardVestmentUVI,
];
