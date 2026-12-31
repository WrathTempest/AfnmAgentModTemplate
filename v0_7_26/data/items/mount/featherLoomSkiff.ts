import { Buff, MountItem } from '../../../types';
import { harmonyStacksStep, harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';
import { getMountSpeed } from '../../../util/getMountSpeed';
import iconAsset from '../../../assets/item/mount/Feather-LoomSkiff.png';

const uplift: Buff = {
  name: 'Uplift',
  icon: iconAsset,
  canStack: true,
  stats: {
    protection: { value: 20, stat: undefined },
    power: { value: 0.2, stat: 'power' },
  },
  onRoundEffects: [{ kind: 'add', amount: { value: -1, stat: undefined } }],
  stacks: 1,
};

const upliftPlus: Buff = {
  name: 'Uplift+',
  icon: iconAsset,
  canStack: true,
  stats: {
    protection: { value: 25, stat: undefined },
    power: { value: 0.25, stat: 'power' },
  },
  onRoundEffects: [{ kind: 'add', amount: { value: -1, stat: undefined } }],
  stacks: 1,
};

const upliftS: Buff = {
  name: 'Uplift S',
  icon: iconAsset,
  canStack: true,
  stats: {
    protection: { value: 30, stat: undefined },
    power: { value: 0.3, stat: 'power' },
  },
  onRoundEffects: [{ kind: 'add', amount: { value: -1, stat: undefined } }],
  stacks: 1,
};

export const featherLoomSkiff: MountItem = {
  kind: 'mount',
  speed: getMountSpeed('lifeFlourishing', 'Early', 1.0),
  buffs: [{ buff: uplift, buffStacks: { value: 2, stat: undefined } }],
  name: 'Feather-Loom Skiff',
  description:
    'The Yanshi Yun islands produced two materials that craftsmen on the outer coast spent decades trying to combine: yumao plumage, which resists compression and holds structural load along the quill axis, and linghuang thread, which binds without adding weight. The skiffs that resulted from finally solving that problem are flat platforms rather than vessels, woven rather than built, and they ride the island storms with a steadiness that heavier craft cannot match.',
  icon: iconAsset,
  customTransform: 'translate3d(5px, 50px, 0)',
  stacks: 1,
  rarity: 'empowered',
  realm: 'lifeFlourishing',
};

export const featherLoomSkiffPlus: MountItem = {
  kind: 'mount',
  speed: getMountSpeed('lifeFlourishing', 'Early', 1.15),
  buffs: [{ buff: upliftPlus, buffStacks: { value: 2, stat: undefined } }],
  name: 'Feather-Loom Skiff+',
  description:
    'The Yanshi Yun islands produced two materials that craftsmen on the outer coast spent decades trying to combine: yumao plumage, which resists compression and holds structural load along the quill axis, and linghuang thread, which binds without adding weight. The skiffs that resulted from finally solving that problem are flat platforms rather than vessels, woven rather than built, and they ride the island storms with a steadiness that heavier craft cannot match.',
  icon: iconAsset,
  customTransform: 'translate3d(5px, 50px, 0)',
  stacks: 1,
  rarity: 'resplendent',
  realm: 'lifeFlourishing',
};

export const featherLoomSkiffS: MountItem = {
  kind: 'mount',
  speed: getMountSpeed('lifeFlourishing', 'Early', 1.3),
  buffs: [{ buff: upliftS, buffStacks: { value: 2, stat: undefined, upgradeKey: 'upliftStacks' } }],
  name: 'Feather-Loom Skiff S',
  description:
    'The Yanshi Yun islands produced two materials that craftsmen on the outer coast spent decades trying to combine: yumao plumage, which resists compression and holds structural load along the quill axis, and linghuang thread, which binds without adding weight. The skiffs that resulted from finally solving that problem are flat platforms rather than vessels, woven rather than built, and they ride the island storms with a steadiness that heavier craft cannot match.',
  icon: iconAsset,
  customTransform: 'translate3d(5px, 50px, 0)',
  stacks: 1,
  rarity: 'incandescent',
  realm: 'lifeFlourishing',
  upgradeHarmonies: {
    forge: harmonyStatUpgrade('stats_speed', 'Speed'),
    enhancingEcho: harmonyStacksStep('upliftStacks', 'Uplift', 8, { step: 1 }),
  },
};

export const featherLoomSkiffs = [featherLoomSkiff, featherLoomSkiffPlus, featherLoomSkiffS];
