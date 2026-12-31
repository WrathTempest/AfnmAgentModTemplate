import { Buff, MountItem } from '../../../types';
import { harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';
import { getMountSpeed } from '../../../util/getMountSpeed';
import skiff from '../../../assets/item/mount/flyingSkiff.png';
import dinghy from '../../../assets/item/mount/flyingDinghy.png';
import ship from '../../../assets/item/mount/flyingShip.png';
import cruiser from '../../../assets/item/mount/flyingCruiser.png';
import { cruiserShot } from './cruiserShot';
import { cruiserCannonVfx } from '../../vfx/techniques/cruiser-cannon';

export const cruiserCannonBuff: Buff = {
  name: 'Cruiser Cannon',
  icon: cruiser,
  canStack: false,
  vfx: [cruiserCannonVfx],
  stats: undefined,
  tooltip: `Before each technique consume <num>1</num> <itm>Cruiser Shot</itm> from your spatial ring and fire a devastating cannon shot dealing {damage.amount} damage. Requires <itm>Cruiser Shots</itm> to be held.`,
  condition: {
    kind: 'inventoryItem',
    itemName: cruiserShot.name,
    count: 1,
    mode: 'more',
  },
  beforeTechniqueEffects: [
    {
      kind: 'consumeInventoryItem',
      itemName: cruiserShot.name,
      amount: { value: 1, stat: undefined },
    },
    {
      kind: 'damage',
      amount: {
        value: 5,
        stat: 'artefactpower',
        isItem: true,
      },
    },
  ],
  stacks: 1,
  combatImage: {
    position: 'floating',
    image: cruiser,
    flight: 'patrol',
  },
};

export const cruiserCannonBuffPlus: Buff = {
  ...cruiserCannonBuff,
  name: 'Cruiser Cannon+',
  tooltip: `Before each technique consume <num>1</num> <itm>Cruiser Shot</itm> from your spatial ring and fire a devastating cannon shot dealing {damage.amount} damage. Requires <itm>Cruiser Shots</itm> to be held.`,
  beforeTechniqueEffects: [
    {
      kind: 'consumeInventoryItem',
      itemName: cruiserShot.name,
      amount: { value: 1, stat: undefined },
    },
    {
      kind: 'damage',
      amount: {
        value: 7,
        stat: 'artefactpower',
        isItem: true,
      },
    },
  ],
};

export const cruiserCannonBuffS: Buff = {
  ...cruiserCannonBuff,
  name: 'Cruiser Cannon S',
  tooltip: `Before each technique consume <num>1</num> <itm>Cruiser Shot</itm> from your spatial ring and fire a devastating cannon shot dealing {damage.amount} damage. Requires <itm>Cruiser Shots</itm> to be held.`,
  beforeTechniqueEffects: [
    {
      kind: 'consumeInventoryItem',
      itemName: cruiserShot.name,
      amount: { value: 1, stat: undefined },
    },
    {
      kind: 'damage',
      amount: {
        value: 10,
        stat: 'artefactpower',
        isItem: true,
        upgradeKey: 'cannonDamage',
      },
    },
  ],
};

export const cruiserCannonBuffUVI: Buff = {
  ...cruiserCannonBuff,
  name: 'Cruiser Cannon U',
  tooltip: `Before each technique consume <num>1</num> <itm>Cruiser Shot</itm> from your spatial ring and fire a devastating cannon shot dealing {damage.amount} damage. Requires <itm>Cruiser Shots</itm> to be held.`,
  beforeTechniqueEffects: [
    {
      kind: 'consumeInventoryItem',
      itemName: cruiserShot.name,
      amount: { value: 1, stat: undefined },
    },
    {
      kind: 'damage',
      amount: {
        value: 13,
        stat: 'artefactpower',
        isItem: true,
        upgradeKey: 'cannonDamage',
      },
    },
  ],
};

export const observerSkiff: MountItem = {
  kind: 'mount',
  masteryPoints: 25,
  speed: getMountSpeed('meridianOpening', 'Early', 1),
  name: 'Flying Skiff',
  description:
    "A flying skiff made of lightweight but durable materials. Designed with the intent to protect a user from unwanted combat, allowing for swift retreat from even certain death. Originally a design by a free cultivator, this schematics were sold in the hope of benefitting any and all humans around the world. However, the designs were quickly snatched up by greedy businessmen, with it ultimately ending up in the hands of the Nine Mountain Sect. Now, it is available to any who provide service to the sect, or it's lucrative Star Observers faction.",
  icon: skiff,
  customTransform: 'translate3d(5px, 50px, 0)',
  stacks: 1,
  rarity: 'empowered',
  realm: 'meridianOpening',
};

export const observerSkiffPlus: MountItem = {
  kind: 'mount',
  masteryPoints: 35,
  speed: getMountSpeed('meridianOpening', 'Early', 1.15),
  name: 'Flying Skiff+',
  description:
    "A flying skiff made of lightweight but durable materials. Designed with the intent to protect a user from unwanted combat, allowing for swift retreat from even certain death. Originally a design by a free cultivator, this schematics were sold in the hope of benefitting any and all humans around the world. However, the designs were quickly snatched up by greedy businessmen, with it ultimately ending up in the hands of the Nine Mountain Sect. Now, it is available to any who provide service to the sect, or it's lucrative Star Observers faction.",
  icon: skiff,
  customTransform: 'translate3d(5px, 50px, 0)',
  stacks: 1,
  rarity: 'resplendent',
  realm: 'meridianOpening',
};

export const observerSkiffs = [observerSkiff, observerSkiffPlus];

export const observerDinghy: MountItem = {
  kind: 'mount',
  masteryPoints: 45,
  speed: getMountSpeed('qiCondensation', 'Early', 1),
  name: 'Flying Dinghy',
  description:
    "A flying dinghy filled with complex formations that reduce the weight of all items on board. Designed with the intent to protect a user from unwanted combat, allowing for swift retreat from even certain death. Despite it's lightweight design, it still has enough defenses to keep it's rider safe until fleeing far from danger. This recipe was designed by a minor noble, and offered to the Jinshu family as tribute. It was only accepted originally as a formality, but was quickly marked up and sold to the remaining powers of the world, for it truly is a world class design.",
  icon: dinghy,
  customTransform: 'translate3d(5px, 0px, 0) scale(1.5)',
  stacks: 1,
  rarity: 'empowered',
  realm: 'qiCondensation',
};

export const observerDinghyPlus: MountItem = {
  kind: 'mount',
  masteryPoints: 55,
  speed: getMountSpeed('qiCondensation', 'Early', 1.15),
  name: 'Flying Dinghy+',
  description:
    "A flying dinghy filled with complex formations that reduce the weight of all items on board. Designed with the intent to protect a user from unwanted combat, allowing for swift retreat from even certain death. Despite it's lightweight design, it still has enough defenses to keep it's rider safe until fleeing far from danger. This recipe was designed by a minor noble, and offered to the Jinshu family as tribute. It was only accepted originally as a formality, but was quickly marked up and sold to the remaining powers of the world, for it truly is a world class design.",
  icon: dinghy,
  customTransform: 'translate3d(5px, 0px, 0) scale(1.5)',
  stacks: 1,
  rarity: 'resplendent',
  realm: 'qiCondensation',
};

export const observerDinghys = [observerDinghy, observerDinghyPlus];

export const observerShip: MountItem = {
  kind: 'mount',
  masteryPoints: 65,
  speed: getMountSpeed('coreFormation', 'Early', 1),
  name: 'Flying Ship',
  description:
    "A flying ship armored with the densest metals and crystal found in the Shugou Chasm. Lined with innumerable formations that raise it's defense to a peak, and it's speed to the limit. Designed with the intent to protect a user from unwanted combat, allowing for swift retreat from even certain death. One of the most common designs amongst the wealthiest merchants, this ship is visible at any high class event. Designed on a whim by the Forgelord of the Nine Mountain Sect, and given to a random disciple who happened to provide him resources he needed by chance. That disciple later disappeared, but this recipe and it\'s resulting products quickly started spreading worldwide.",
  icon: ship,
  customTransform: 'translate3d(-10px, 35px, 0) scale(1.5)',
  stacks: 1,
  rarity: 'empowered',
  realm: 'coreFormation',
};

export const observerShipPlus: MountItem = {
  kind: 'mount',
  masteryPoints: 75,
  speed: getMountSpeed('coreFormation', 'Early', 1.25),
  name: 'Flying Ship+',
  description:
    "A flying ship armored with the densest metals and crystal found in the Shugou Chasm. Lined with innumerable formations that raise it's defense to a peak, and it's speed to the limit. Designed with the intent to protect a user from unwanted combat, allowing for swift retreat from even certain death. One of the most common designs amongst the wealthiest merchants, this ship is visible at any high class event. Designed on a whim by the Forgelord of the Nine Mountain Sect, and given to a random disciple who happened to provide him resources he needed by chance. That disciple later disappeared, but this recipe and it\'s resulting products quickly started spreading worldwide.",
  icon: ship,
  customTransform: 'translate3d(-10px, 35px, 0) scale(1.5)',
  stacks: 1,
  rarity: 'resplendent',
  realm: 'coreFormation',
};

export const observerShipS: MountItem = {
  kind: 'mount',
  masteryPoints: 85,
  speed: getMountSpeed('coreFormation', 'Early', 1.5),
  name: 'Flying Ship S',
  description:
    "A flying ship armored with the densest metals and crystal found in the Shugou Chasm. Lined with innumerable formations that raise it's defense to a peak, and it's speed to the limit. Designed with the intent to protect a user from unwanted combat, allowing for swift retreat from even certain death. One of the most common designs amongst the wealthiest merchants, this ship is visible at any high class event. Designed on a whim by the Forgelord of the Nine Mountain Sect, and given to a random disciple who happened to provide him resources he needed by chance. That disciple later disappeared, but this recipe and it\'s resulting products quickly started spreading worldwide.",
  icon: ship,
  customTransform: 'translate3d(-10px, 35px, 0) scale(1.5)',
  stacks: 1,
  rarity: 'incandescent',
  realm: 'coreFormation',
  upgradeHarmonies: {
    alchemical: harmonyStatUpgrade('stats_speed', 'Speed'),
  },
};

export const observerShipU: MountItem = {
  kind: 'mount',
  masteryPoints: 90,
  speed: getMountSpeed('pillarCreation', 'Early', 1.2),
  name: 'Flying Ship U',
  description:
    "A flying ship armored with the densest metals and crystal found in the Shugou Chasm. Lined with innumerable formations that raise it's defense to a peak, and it's speed to the limit. Designed with the intent to protect a user from unwanted combat, allowing for swift retreat from even certain death. One of the most common designs amongst the wealthiest merchants, this ship is visible at any high class event. Designed on a whim by the Forgelord of the Nine Mountain Sect, and given to a random disciple who happened to provide him resources he needed by chance. That disciple later disappeared, but this recipe and it\'s resulting products quickly started spreading worldwide.",
  icon: ship,
  customTransform: 'translate3d(-10px, 35px, 0) scale(1.5)',
  stacks: 1,
  rarity: 'resplendent',
  realm: 'pillarCreation',
  upgradedFrom: observerShipS,
  upgradeHarmonies: observerShipS.upgradeHarmonies,
};

export const observerShips = [observerShip, observerShipPlus, observerShipS, observerShipU];

export const observerCruiser: MountItem = {
  kind: 'mount',
  masteryPoints: 85,
  speed: getMountSpeed('pillarCreation', 'Early', 1),
  name: 'Flying Cruiser',
  description:
    "A flying cruiser made with the most powerful armaments and defensive capabilities. Not only does this vessel prove a threat to anything it comes across, it also serves as one of the fastest man made mounts to date. Despite it's combat oriented designs, the root purpose was to protect a user from unwanted combat, allowing for swift retreat from even certain death. It easily excels in any metric measured.",
  icon: cruiser,
  customTransform: 'translate3d(5px, 35px, 0) scale(1.5)',
  stacks: 1,
  rarity: 'empowered',
  realm: 'pillarCreation',
  buffs: [
    {
      buff: cruiserCannonBuff,
      buffStacks: { value: 1, stat: undefined },
    },
  ],
};

export const observerCruiserPlus: MountItem = {
  kind: 'mount',
  masteryPoints: 95,
  speed: getMountSpeed('pillarCreation', 'Early', 1.25),
  name: 'Flying Cruiser+',
  description:
    "A flying cruiser made with the most powerful armaments and defensive capabilities. Not only does this vessel prove a threat to anything it comes across, it also serves as one of the fastest man made mounts to date. Despite it's combat oriented designs, the root purpose was to protect a user from unwanted combat, allowing for swift retreat from even certain death. It easily excels in any metric measured.",
  icon: cruiser,
  customTransform: 'translate3d(5px, 35px, 0) scale(1.5)',
  stacks: 1,
  rarity: 'resplendent',
  realm: 'pillarCreation',
  buffs: [
    {
      buff: cruiserCannonBuffPlus,
      buffStacks: { value: 1, stat: undefined },
    },
  ],
};

export const observerCruiserS: MountItem = {
  kind: 'mount',
  masteryPoints: 105,
  speed: getMountSpeed('pillarCreation', 'Early', 1.5),
  name: 'Flying Cruiser S',
  description:
    "A flying cruiser made with the most powerful armaments and defensive capabilities. Not only does this vessel prove a threat to anything it comes across, it also serves as one of the fastest man made mounts to date. Despite it's combat oriented designs, the root purpose was to protect a user from unwanted combat, allowing for swift retreat from even certain death. It easily excels in any metric measured.",
  icon: cruiser,
  customTransform: 'translate3d(5px, 35px, 0) scale(1.5)',
  stacks: 1,
  rarity: 'incandescent',
  realm: 'pillarCreation',
  buffs: [
    {
      buff: cruiserCannonBuffS,
      buffStacks: { value: 1, stat: undefined },
    },
  ],
  upgradeHarmonies: {
    alchemical: harmonyStatUpgrade('stats_speed', 'Speed'),
    eccentricDecree: harmonyStatUpgrade('cannonDamage', 'Cannon Damage'),
  },
};

export const observerCruiserUVI: MountItem = {
  kind: 'mount',
  masteryPoints: 115,
  speed: getMountSpeed('lifeFlourishing', 'Early', 1.5),
  name: 'Flying Cruiser U (VI)',
  description:
    "A flying cruiser made with the most powerful armaments and defensive capabilities. Not only does this vessel prove a threat to anything it comes across, it also serves as one of the fastest man made mounts to date. Despite it's combat oriented designs, the root purpose was to protect a user from unwanted combat, allowing for swift retreat from even certain death. It easily excels in any metric measured.",
  icon: cruiser,
  customTransform: 'translate3d(5px, 35px, 0) scale(1.5)',
  stacks: 1,
  rarity: 'resplendent',
  realm: 'lifeFlourishing',
  upgradedFrom: observerCruiserS,
  buffs: [
    {
      buff: cruiserCannonBuffUVI,
      buffStacks: { value: 1, stat: undefined },
    },
  ],
  upgradeHarmonies: observerCruiserS.upgradeHarmonies,
};

export const observerCruisers = [
  observerCruiser,
  observerCruiserPlus,
  observerCruiserS,
  observerCruiserUVI,
];

export const observerMounts = [
  ...observerSkiffs,
  ...observerDinghys,
  ...observerShips,
  ...observerCruisers,
];
