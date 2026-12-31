import { ClothingEnchantment, EnchantmentMap } from '../../../types/item';
import { rarities } from '../../../types/rarity';
import { realms } from '../../../types/realm';
import { createEnchantmentMap } from '../../../util/createEnchantmentMap';
import { getClothingCharisma } from '../../../util/getClothingCharisma';

export const charismaEnchantments: ClothingEnchantment[] = realms.flatMap(
  (realm): ClothingEnchantment[] =>
    rarities.map(
      (rarity): ClothingEnchantment => ({
        kind: `elegant_${realm}_${rarity}`,
        realm: realm,
        rarity: rarity,
        itemKind: 'clothing',
        name: 'Elegant',
        charisma: getClothingCharisma(realm, 0.4 + rarities.indexOf(rarity) * 0.1),
      }),
    ),
);

export const clothingCharismaEnchantmentMap: EnchantmentMap<ClothingEnchantment> =
  createEnchantmentMap(charismaEnchantments);
