import { getFlatHealth } from '../../../util/battleLengthToTTK';
import { ClothingItem } from '../../../types/item';

import sectDiscipleGarbIcon from '../../../assets/item/clothing/sectDiscipleGarb.png';
import sectDiscipleGarbPlusIcon from '../../../assets/item/clothing/sectDiscipleGarbPlus.png';
import { getClothingDefense } from '../../../util/entityUtils';
import { getClothingCharisma } from '../../../util/getClothingCharisma';
import { realms, realmToTier, Realm } from '../../../types/realm';

export const sectDiscipleGarbs: ClothingItem[] = realms.map((e) => ({
  kind: 'clothing',
  charisma: getClothingCharisma(e, 0.7),
  stats: {
    defense: getClothingDefense(e, 0.5),
    maxbarrier: Math.floor(getFlatHealth(e, 'Early') * 0.1),
  },
  name: `Nine Mountain Disciple Garb (${realmToTier[e]})`,
  description:
    'Clothing emblazoned with the markings of the Nine Mountain Sect. Infused with Qi to give it an eye-catching appearance.',
  icon: sectDiscipleGarbIcon,
  stacks: 1,
  rarity: 'mundane',
  realm: e,
}));

export const sectDiscipleGarbMap: Record<Realm, ClothingItem> = sectDiscipleGarbs.reduce(
  (map, e) => {
    map[e.realm] = e;
    return map;
  },
  {} as Record<Realm, ClothingItem>,
);

export const sectDiscipleGarbsPlus: ClothingItem[] = realms.map((e) => ({
  kind: 'clothing',
  charisma: getClothingCharisma(e, 0.9),
  stats: {
    defense: getClothingDefense(e, 1),
    maxbarrier: Math.floor(getFlatHealth(e, 'Early') * 0.1),
  },
  name: `Nine Mountain Disciple Garb+ (${realmToTier[e]})`,
  description:
    'Perfectly made clothing emblazoned with the markings of the Nine Mountain Sect. Infused with Qi to give it an eye-catching appearance.',
  icon: sectDiscipleGarbPlusIcon,
  stacks: 1,
  rarity: 'qitouched',
  realm: e,
}));

export const sectDiscipleGarbPlusMap: Record<Realm, ClothingItem> = sectDiscipleGarbsPlus.reduce(
  (map, e) => {
    map[e.realm] = e;
    return map;
  },
  {} as Record<Realm, ClothingItem>,
);

export const sectDiscipleGarb = [...sectDiscipleGarbs, ...sectDiscipleGarbsPlus];
