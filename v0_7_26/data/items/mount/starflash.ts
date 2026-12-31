import { MountItem } from '../../../types/item';
import { harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';
import { getClothingCharisma } from '../../../util/getClothingCharisma';
import { getMountSpeed } from '../../../util/getMountSpeed';

import icon from '../../../assets/item/mount/starflash.png';

export const starflash: MountItem = {
  kind: 'mount',
  speed: getMountSpeed('pillarCreation', 'Late', 1),
  charisma: getClothingCharisma('pillarCreation', 0.3),
  name: 'Starflash',
  description:
    'Crafted from the rarest of materials, and imbued with the unstoppable speed that brought a fallen star to the ground, this mount is the envy of all. Moving so fast that it seems to be teleporting, it can bring its rider to the source of any star event almost before the great calamity strikes the earth.',
  icon: icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'pillarCreation',
};

export const starflashPlus: MountItem = {
  kind: 'mount',
  speed: getMountSpeed('pillarCreation', 'Late', 1.2),
  charisma: getClothingCharisma('pillarCreation', 0.4),
  name: 'Starflash+',
  description:
    'Crafted from the rarest of materials, and imbued with the unstoppable speed that brought a fallen star to the ground, this mount is the envy of all. Moving so fast that it seems to be teleporting, it can bring its rider to the source of any star event almost before the great calamity strikes the earth.',
  icon: icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'pillarCreation',
};

export const starflashS: MountItem = {
  kind: 'mount',
  speed: getMountSpeed('pillarCreation', 'Late', 1.4),
  charisma: getClothingCharisma('pillarCreation', 0.5),
  name: 'Starflash S',
  description:
    'Crafted from the rarest of materials, and imbued with the unstoppable speed that brought a fallen star to the ground, this mount is the envy of all. Moving so fast that it seems to be teleporting, it can bring its rider to the source of any star event almost before the great calamity strikes the earth.',
  icon: icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'pillarCreation',
  upgradeHarmonies: {
    forge: harmonyStatUpgrade('stats_speed', 'Speed'),
    alchemical: harmonyStatUpgrade('stats_charisma', 'Charisma'),
  },
};

export const starflashUVI: MountItem = {
  kind: 'mount',
  speed: getMountSpeed('lifeFlourishing', 'Late', 1.4),
  charisma: getClothingCharisma('lifeFlourishing', 0.5),
  name: 'Starflash U (VI)',
  description:
    'Crafted from the rarest of materials, and imbued with the unstoppable speed that brought a fallen star to the ground, this mount is the envy of all. Moving so fast that it seems to be teleporting, it can bring its rider to the source of any star event almost before the great calamity strikes the earth.',
  icon: icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'lifeFlourishing',
  upgradedFrom: starflashS,
  upgradeHarmonies: starflashS.upgradeHarmonies,
};

export const starflashs = [starflash, starflashPlus, starflashS, starflashUVI];
