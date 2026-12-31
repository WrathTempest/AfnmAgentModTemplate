import { MountItem } from '../../../types/item';
import { harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';
import { getMountSpeed } from '../../../util/getMountSpeed';

import icon from '../../../assets/item/mount/soaringDisks.png';

export const soaringDisks: MountItem = {
  kind: 'mount',
  speed: getMountSpeed('coreFormation', 'Late', 0.8),
  name: 'Soaring Disks',
  description:
    'These disks are designed for nothing more than to go fast. Though hard to ride due to their miniature size, they are popular with those who value the thrill of speed and the feeling of the wind in their face.',
  icon: icon,
  customTransform: 'translate3d(5px, 45px, 0) scale(0.7)',
  stacks: 1,
  rarity: 'empowered',
  realm: 'coreFormation',
};

export const soaringDisksPlus: MountItem = {
  kind: 'mount',
  speed: getMountSpeed('coreFormation', 'Late', 1),
  name: 'Soaring Disks+',
  description:
    'These disks are designed for nothing more than to go fast. Though hard to ride due to their miniature size, they are popular with those who value the thrill of speed and the feeling of the wind in their face.',
  icon: icon,
  customTransform: 'translate3d(5px, 45px, 0) scale(0.7)',
  stacks: 1,
  rarity: 'resplendent',
  realm: 'coreFormation',
};

export const soaringDisksS: MountItem = {
  kind: 'mount',
  speed: getMountSpeed('coreFormation', 'Late', 1.2),
  name: 'Soaring Disks S',
  description:
    'These disks are designed for nothing more than to go fast. Though hard to ride due to their miniature size, they are popular with those who value the thrill of speed and the feeling of the wind in their face.',
  icon: icon,
  customTransform: 'translate3d(5px, 45px, 0) scale(0.7)',
  stacks: 1,
  rarity: 'incandescent',
  realm: 'coreFormation',
  upgradeHarmonies: {
    forge: harmonyStatUpgrade('stats_speed', 'Speed'),
  },
};

export const soaringDisksUV: MountItem = {
  kind: 'mount',
  speed: getMountSpeed('pillarCreation', 'Early', 1.2),
  name: 'Soaring Disks U (V)',
  description:
    'These disks are designed for nothing more than to go fast. Though hard to ride due to their miniature size, they are popular with those who value the thrill of speed and the feeling of the wind in their face.',
  icon: icon,
  customTransform: 'translate3d(5px, 45px, 0) scale(0.7)',
  stacks: 1,
  rarity: 'resplendent',
  realm: 'pillarCreation',
  upgradedFrom: soaringDisksS,
  upgradeHarmonies: soaringDisksS.upgradeHarmonies,
};

export const soaringDiskss = [soaringDisks, soaringDisksPlus, soaringDisksS, soaringDisksUV];
