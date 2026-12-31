import { Buff, MountItem } from '../../../types';
import { harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';
import { getMountSpeed } from '../../../util/getMountSpeed';

import icon from '../../../assets/item/mount/mobileMeditationFormation.png';

const stillMindWeak: Buff = {
  name: 'Still Mind',
  icon,
  canStack: false,
  stats: undefined,
  onRoundEffects: [
    {
      kind: 'heal',
      amount: { value: 0.05, stat: 'maxhp', upgradeKey: 'stillMindHeal' },
    },
    {
      kind: 'add',
      amount: { value: -1, stat: undefined },
    },
  ],
  stacks: 5,
};

const stillMindModerate: Buff = {
  name: 'Still Mind',
  icon,
  canStack: false,
  stats: undefined,
  onRoundEffects: [
    {
      kind: 'heal',
      amount: { value: 0.07, stat: 'maxhp', upgradeKey: 'stillMindHeal' },
    },
    {
      kind: 'add',
      amount: { value: -1, stat: undefined },
    },
  ],
  stacks: 5,
};

const stillMindStrong: Buff = {
  name: 'Still Mind',
  icon,
  canStack: false,
  stats: undefined,
  onRoundEffects: [
    {
      kind: 'heal',
      amount: { value: 0.1, stat: 'maxhp', upgradeKey: 'stillMindHeal' },
    },
    {
      kind: 'add',
      amount: { value: -1, stat: undefined },
    },
  ],
  stacks: 5,
};

const stillMindUVI: Buff = {
  name: 'Still Mind',
  icon,
  canStack: false,
  stats: undefined,
  onRoundEffects: [
    {
      kind: 'heal',
      amount: { value: 0.13, stat: 'maxhp', upgradeKey: 'stillMindHeal' },
    },
    {
      kind: 'add',
      amount: { value: -1, stat: undefined },
    },
  ],
  stacks: 5,
};

export const mobileMeditationFormation: MountItem = {
  kind: 'mount',
  explorationBonus: 1,
  speed: getMountSpeed('pillarCreation', 'Middle', 1),
  buffs: [{ buff: stillMindWeak, buffStacks: { value: 5, stat: undefined } }],
  name: 'Mobile Meditation Formation',
  description:
    'A formation of crystals, woven fabric, and shimmering golden metal. With the application of qi it can move itself and its rider to any point they can see in the blink of an eye. A few enterprising individuals have attempted to combine this effect with a telescope pointed at the heavens. Sadly, however, no such intrepid explorer has ever returned to tell of the result.',
  icon,
  customTransform: 'translate3d(5px, 45px, 0) scale(0.7)',
  stacks: 1,
  rarity: 'empowered',
  realm: 'pillarCreation',
};

export const mobileMeditationFormationPlus: MountItem = {
  kind: 'mount',
  explorationBonus: 1,
  speed: getMountSpeed('pillarCreation', 'Middle', 1.2),
  buffs: [{ buff: stillMindModerate, buffStacks: { value: 5, stat: undefined } }],
  name: 'Mobile Meditation Formation',
  description:
    'A formation of crystals, woven fabric, and shimmering golden metal. With the application of qi it can move itself and its rider to any point they can see in the blink of an eye. A few enterprising individuals have attempted to combine this effect with a telescope pointed at the heavens. Sadly, however, no such intrepid explorer has ever returned to tell of the result.',
  icon,
  customTransform: 'translate3d(5px, 45px, 0) scale(0.7)',
  stacks: 1,
  rarity: 'resplendent',
  realm: 'pillarCreation',
};

export const mobileMeditationFormationS: MountItem = {
  kind: 'mount',
  explorationBonus: 2,
  speed: getMountSpeed('pillarCreation', 'Middle', 1.4),
  buffs: [{ buff: stillMindStrong, buffStacks: { value: 5, stat: undefined } }],
  name: 'Mobile Meditation Formation',
  description:
    'A formation of crystals, woven fabric, and shimmering golden metal. With the application of qi it can move itself and its rider to any point they can see in the blink of an eye. A few enterprising individuals have attempted to combine this effect with a telescope pointed at the heavens. Sadly, however, no such intrepid explorer has ever returned to tell of the result.',
  icon,
  customTransform: 'translate3d(5px, 45px, 0) scale(0.7)',
  stacks: 1,
  rarity: 'incandescent',
  realm: 'pillarCreation',
  upgradeHarmonies: {
    inscription: harmonyStatUpgrade('stats_speed', 'Speed'),
    // The Still Mind heal is this mount's secondary combat effect. Give one
    // harmony a multiply on it (mirroring the Observer Cruiser's
    // Cannon Damage) so the quality tier actually reaches the secondary effect
    // instead of every harmony only scaling Speed.
    eccentricDecree: harmonyStatUpgrade('stillMindHeal', 'Still Mind', {
        tooltip: 'Increase <name>Still Mind</name> healing by <num>{change}%</num>',
      }),
  },
};

export const mobileMeditationFormationUVI: MountItem = {
  kind: 'mount',
  explorationBonus: 2,
  speed: getMountSpeed('lifeFlourishing', 'Middle', 1.4),
  buffs: [{ buff: stillMindUVI, buffStacks: { value: 5, stat: undefined } }],
  name: 'Mobile Meditation Formation U (VI)',
  description:
    'A formation of crystals, woven fabric, and shimmering golden metal. With the application of qi it can move itself and its rider to any point they can see in the blink of an eye. A few enterprising individuals have attempted to combine this effect with a telescope pointed at the heavens. Sadly, however, no such intrepid explorer has ever returned to tell of the result.',
  icon,
  customTransform: 'translate3d(5px, 45px, 0) scale(0.7)',
  stacks: 1,
  rarity: 'resplendent',
  realm: 'lifeFlourishing',
  upgradedFrom: mobileMeditationFormationS,
  upgradeHarmonies: mobileMeditationFormationS.upgradeHarmonies,
};

export const mobileMeditationFormations = [
  mobileMeditationFormation,
  mobileMeditationFormationPlus,
  mobileMeditationFormationS,
  mobileMeditationFormationUVI,
];
