import { ClothingEnchantment, EnchantmentMap } from '../../../types/item';
import { rarities } from '../../../types/rarity';
import { realms } from '../../../types/realm';
import { createEnchantmentMap } from '../../../util/createEnchantmentMap';
import { getClothingDefense } from '../../../util/entityUtils';

export const deflectingEnchantments: ClothingEnchantment[] = realms.flatMap(
  (realm): ClothingEnchantment[] =>
    rarities.map(
      (rarity): ClothingEnchantment => ({
        kind: `deflecting_${realm}_${rarity}`,
        realm: realm,
        rarity: rarity,
        itemKind: 'clothing',
        name: 'Deflecting',
        combatStats: {
          defense: getClothingDefense(realm, 0.3 + rarities.indexOf(rarity) * 0.05),
          barrierMitigation: (rarities.indexOf(rarity) + 1) * 2,
        },
      }),
    ),
);

export const clothingDeflectingEnchantmentMap: EnchantmentMap<ClothingEnchantment> =
  createEnchantmentMap(deflectingEnchantments);
