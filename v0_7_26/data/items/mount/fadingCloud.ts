import { Buff, MountItem } from '../../../types';
import { harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';
import { getMountSpeed } from '../../../util/getMountSpeed';
import { getClothingCharisma } from '../../../util/getClothingCharisma';

import icon0 from '../../../assets/item/mount/fadingCloud0.png';
import icon1 from '../../../assets/item/mount/fadingCloud1.png';
import icon2 from '../../../assets/item/mount/fadingCloud2.png';
import icon3 from '../../../assets/item/mount/fadingCloud3.png';
import icon4 from '../../../assets/item/mount/fadingCloud4.png';
import icon5 from '../../../assets/item/mount/fadingCloud5.png';
import icon6 from '../../../assets/item/mount/fadingCloud6.png';

// Tier III+ buff - Cloud Shroud: Provides barrier at combat start
const cloudShroudWeak: Buff = {
  name: 'Cloud Shroud',
  icon: icon3,
  canStack: false,
  stats: undefined,
  onCombatStartEffects: [
    {
      kind: 'barrier',
      amount: {
        value: 0.2,
        stat: 'maxbarrier',
      },
    },
  ],
  stacks: 1,
};

const cloudShroudModerate: Buff = {
  name: 'Cloud Shroud',
  icon: icon4,
  canStack: false,
  stats: undefined,
  onCombatStartEffects: [
    {
      kind: 'barrier',
      amount: {
        value: 0.3,
        stat: 'maxbarrier',
      },
    },
  ],
  stacks: 1,
};

const cloudShroudStrong: Buff = {
  name: 'Cloud Shroud',
  icon: icon5,
  canStack: false,
  stats: undefined,
  onCombatStartEffects: [
    {
      kind: 'barrier',
      amount: {
        value: 0.4,
        stat: 'maxbarrier',
      },
    },
  ],
  stacks: 1,
};

const cloudShroudPowerful: Buff = {
  name: 'Cloud Shroud',
  icon: icon6,
  canStack: false,
  stats: undefined,
  onCombatStartEffects: [
    {
      kind: 'barrier',
      amount: {
        value: 0.5,
        stat: 'maxbarrier',
      },
    },
  ],
  stacks: 1,
};

const transform = 'translate3d(-10px, 50px, 0) scaleX(-1)';

// Speed-only tiers (Refined, Nimbus).
const cloudSpeedHarmonies = {
  forge: harmonyStatUpgrade('stats_speed', 'Speed'),
};

// Tiers that also carry charisma (Auspicious and above).
const cloudGraceHarmonies = {
  forge: harmonyStatUpgrade('stats_speed', 'Speed'),
  alchemical: harmonyStatUpgrade('stats_charisma', 'Charisma'),
};

// Tier 0 - Base form
export const fadingCloud: MountItem = {
  kind: 'mount',
  speed: getMountSpeed('bodyForging', 'Early', 0.5),
  name: 'Fading Cloud',
  description:
    'A wisp of cloud-like qi barely held together by spiritual will. It wobbles dangerously underfoot but somehow manages to hold your weight. With careful nurturing, it might grow into something more.',
  icon: icon0,
  stacks: 1,
  rarity: 'mundane',
  realm: 'mundane',
  valueTier: 0,
  customTransform: transform,
};

// Tier I - First refinement
export const refinedCloud: MountItem = {
  kind: 'mount',
  speed: getMountSpeed('bodyForging', 'Late', 0.7),
  name: 'Refined Cloud',
  description:
    'Through careful cultivation, the cloud has solidified. It no longer threatens to dissolve beneath you, and responds more readily to your spiritual intent.',
  icon: icon1,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'bodyForging',
  upgradedFrom: fadingCloud,
  valueTier: 0,
  minimumPotential: 2,
  customTransform: transform,
  upgradeHarmonies: cloudSpeedHarmonies,
};

// Tier II - Adds exploration bonus
export const nimbusCloud: MountItem = {
  kind: 'mount',
  speed: getMountSpeed('meridianOpening', 'Late', 0.85),
  explorationBonus: 1,
  name: 'Nimbus Cloud',
  description:
    'The cloud glides effortlessly through the air, instinctively finding the swiftest paths. Areas that once required careful navigation now reveal themselves naturally.',
  icon: icon2,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'meridianOpening',
  upgradedFrom: refinedCloud,
  valueTier: 0,
  minimumPotential: 3,
  customTransform: transform,
  upgradeHarmonies: cloudSpeedHarmonies,
};

// Tier III - Adds charisma and combat buff
export const auspiciousCloud: MountItem = {
  kind: 'mount',
  speed: getMountSpeed('qiCondensation', 'Late', 1.0),
  explorationBonus: 1,
  charisma: getClothingCharisma('qiCondensation', 0.3),
  buffs: [
    {
      buff: cloudShroudWeak,
      buffStacks: { value: 1, stat: undefined },
    },
  ],
  name: 'Auspicious Cloud',
  description:
    "Golden threads of qi visibly flow through the cloud's form. Those who witness your arrival cannot help but take notice, and in battle, the cloud instinctively shields you from harm.",
  icon: icon3,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'qiCondensation',
  upgradedFrom: nimbusCloud,
  valueTier: 0,
  minimumPotential: 4,
  customTransform: transform,
  upgradeHarmonies: cloudGraceHarmonies,
};

// Tier IV - Everything stronger
export const spiritCloud: MountItem = {
  kind: 'mount',
  speed: getMountSpeed('coreFormation', 'Late', 1.1),
  explorationBonus: 1,
  charisma: getClothingCharisma('coreFormation', 0.4),
  buffs: [
    {
      buff: cloudShroudModerate,
      buffStacks: { value: 1, stat: undefined },
    },
  ],
  name: 'Spirit Cloud',
  description:
    'The cloud has developed a protective instinct of its own. When danger approaches, it thickens around its rider like a cocoon of condensed mist, ready to absorb the first blow.',
  icon: icon4,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'coreFormation',
  upgradedFrom: auspiciousCloud,
  valueTier: 0,
  minimumPotential: 5,
  customTransform: transform,
  upgradeHarmonies: cloudGraceHarmonies,
};

// Tier V - Exploration bonus increases
export const celestialNimbus: MountItem = {
  kind: 'mount',
  speed: getMountSpeed('pillarCreation', 'Late', 1.3),
  explorationBonus: 2,
  charisma: getClothingCharisma('pillarCreation', 0.5),
  buffs: [
    {
      buff: cloudShroudStrong,
      buffStacks: { value: 1, stat: undefined },
    },
  ],
  name: 'Celestial Nimbus',
  description:
    'The cloud blazes with inner radiance, moving faster than the eye can track. It seems to know the shortest paths between locations, gliding through spaces others cannot perceive.',
  icon: icon5,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'pillarCreation',
  upgradedFrom: spiritCloud,
  valueTier: 0,
  minimumPotential: 6,
  customTransform: transform,
  upgradeHarmonies: cloudGraceHarmonies,
};

// Tier VI - Maximum power
export const divineCloud: MountItem = {
  kind: 'mount',
  speed: getMountSpeed('lifeFlourishing', 'Late', 1.5),
  explorationBonus: 2,
  charisma: getClothingCharisma('lifeFlourishing', 0.6),
  buffs: [
    {
      buff: cloudShroudPowerful,
      buffStacks: { value: 1, stat: undefined },
    },
  ],
  name: 'Divine Cloud',
  description:
    'A fragment of the heavens themselves. The cloud glows with divine radiance, and those who see it know they witness something sacred. It carries its rider with effortless grace, shielding them from all who would do harm.',
  icon: icon6,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'lifeFlourishing',
  upgradedFrom: celestialNimbus,
  valueTier: 0,
  minimumPotential: 7,
  customTransform: transform,
  upgradeHarmonies: cloudGraceHarmonies,
};

export const fadingClouds = [
  fadingCloud,
  refinedCloud,
  nimbusCloud,
  auspiciousCloud,
  spiritCloud,
  celestialNimbus,
  divineCloud,
];
