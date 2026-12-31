import { getFlatHealth } from '../../../util/battleLengthToTTK';
import { ClothingItem } from '../../../types/item';
import { getClothingDefense } from '../../../util/entityUtils';
import { getClothingCharisma } from '../../../util/getClothingCharisma';
import { harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';

import icon from '../../../assets/item/clothing/echoingWall.png';

export const trueEchoingWall: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('pillarCreation', 0.8),
  stats: {
    defense: getClothingDefense('pillarCreation', 2),
    maxbarrier: Math.floor(getFlatHealth('pillarCreation', 'Late') * 0.4),
    barrierMitigation: 7,
  },
  name: 'True Echoing Wall',
  description:
    'Crafted from the remains of the Emperors court within a Mystical Region, this armour set deflects all attacks that strike it, allowing the wearer to fight on unharmed.',
  icon: icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'pillarCreation',
};

export const trueEchoingWallPlus: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('pillarCreation', 0.9),
  stats: {
    defense: getClothingDefense('pillarCreation', 2.2),
    maxbarrier: Math.floor(getFlatHealth('pillarCreation', 'Late') * 0.5),
    barrierMitigation: 12,
  },
  name: 'True Echoing Wall+',
  description:
    'Crafted from the remains of the Emperors court within a Mystical Region, this armour set deflects all attacks that strike it, allowing the wearer to fight on unharmed.',
  icon: icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'pillarCreation',
};

export const trueEchoingWallS: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('pillarCreation', 1),
  stats: {
    defense: getClothingDefense('pillarCreation', 2.4),
    maxbarrier: Math.floor(getFlatHealth('pillarCreation', 'Late') * 0.6),
    barrierMitigation: 17,
  },
  name: 'True Echoing Wall S',
  description:
    'Crafted from the remains of the Emperors court within a Mystical Region, this armour set deflects all attacks that strike it, allowing the wearer to fight on unharmed.',
  icon: icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'pillarCreation',
  upgradeHarmonies: {
    forge: harmonyStatUpgrade('stats_defense', 'Armour'),
    enhancingEcho: harmonyStatUpgrade('stats_maxbarrier', 'Max Barrier'),
    inscription: harmonyStatUpgrade('stats_barrierMitigation', 'Barrier Effectiveness'),
    eccentricDecree: harmonyStatUpgrade('stats_charisma', 'Charisma'),
  },
};

export const trueEchoingWallUVI: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('lifeFlourishing', 1),
  stats: {
    defense: getClothingDefense('lifeFlourishing', 2.4),
    maxbarrier: Math.floor(getFlatHealth('lifeFlourishing', 'Late') * 0.6),
    barrierMitigation: 22,
  },
  name: 'True Echoing Wall U (VI)',
  description:
    'Crafted from the remains of the Emperors court within a Mystical Region, this armour set deflects all attacks that strike it, allowing the wearer to fight on unharmed.',
  icon: icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'lifeFlourishing',
  upgradedFrom: trueEchoingWallS,
  upgradeHarmonies: trueEchoingWallS.upgradeHarmonies,
};

export const trueEchoingWalls = [
  trueEchoingWall,
  trueEchoingWallPlus,
  trueEchoingWallS,
  trueEchoingWallUVI,
];
