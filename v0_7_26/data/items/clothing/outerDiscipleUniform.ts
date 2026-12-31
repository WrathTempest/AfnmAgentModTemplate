import { getFlatHealth } from '../../../util/battleLengthToTTK';
import icon from '../../../assets/item/clothing/outerDiscipleUniform.png';
import { ClothingItem } from '../../../types/item';
import { Realm, realmToTier, realms } from '../../../types/realm';

import { getClothingDefense } from '../../../util/entityUtils';
import { getClothingCharisma } from '../../../util/getClothingCharisma';

export const outerDiscipleUniforms: ClothingItem[] = realms.map((e) => ({
  kind: 'clothing',
  charisma: getClothingCharisma(e, 0.55),
  stats: {
    defense: getClothingDefense(e, 0.5),
    maxbarrier: Math.floor(getFlatHealth(e, 'Early') * 0.1),
  },
  name: `Outer Disciple Uniform (${realmToTier[e]})`,
  description:
    'The uniform for the Outer Disciples of the Nine Mountain Sect. Despite its delicate appearance, the qi infusing it makes it as tough as steel.',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: e,
}));

export const outerDiscipleUniformMap: Record<Realm, ClothingItem> = outerDiscipleUniforms.reduce(
  (map, e) => {
    map[e.realm] = e;
    return map;
  },
  {} as Record<Realm, ClothingItem>,
);
