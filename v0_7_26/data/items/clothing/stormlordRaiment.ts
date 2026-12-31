import { ClothingItem } from '../../../types/item';
import { getClothingDefense } from '../../../util/entityUtils';
import { getClothingCharisma } from '../../../util/getClothingCharisma';

import icon from '../../../assets/item/clothing/stormlordRaiment.png';

export const stormlordRaimentIII: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('qiCondensation', 0.9),
  stats: {
    defense: getClothingDefense('qiCondensation', 1.3),
    cloudBoost: 10,
    critmultiplier: 60,
  },
  name: 'Stormlord Raiment (III)',
  description:
    'This armour set, forged from attuned copper and a storm orb, allows the wearer unparalleled control over storms. In fact, clouds will often form in the vicinity of this armour, meaning storage must be carefully considered to not cause damage to the room around it.',
  icon: icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'qiCondensation',
};

export const stormlordRaimentPlusIII: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('qiCondensation', 1.1),
  stats: {
    defense: getClothingDefense('qiCondensation', 1.9),
    cloudBoost: 20,
    critmultiplier: 100,
  },
  name: 'Stormlord Raiment+ (III)',
  description:
    'This armour set, forged from attuned copper and a storm orb, allows the wearer unparalleled control over storms. In fact, clouds will often form in the vicinity of this armour, meaning storage must be carefully considered to not cause damage to the room around it.',
  icon: icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'qiCondensation',
};

export const stormlordRaimentIV: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('coreFormation', 0.9),
  stats: {
    defense: getClothingDefense('coreFormation', 1.3),
    cloudBoost: 10,
    critmultiplier: 60,
  },
  name: 'Stormlord Raiment (IV)',
  description:
    'This armour set, forged from attuned copper and a storm orb, allows the wearer unparalleled control over storms. In fact, clouds will often form in the vicinity of this armour, meaning storage must be carefully considered to not cause damage to the room around it.',
  icon: icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'coreFormation',
};

export const stormlordRaiment = [stormlordRaimentIII, stormlordRaimentPlusIII, stormlordRaimentIV];
