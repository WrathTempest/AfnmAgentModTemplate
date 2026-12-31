import { ClothingEnchantment, EnchantmentMap } from '../../../types/item';
import { rarities } from '../../../types/rarity';
import { realms } from '../../../types/realm';
import { createEnchantmentMap } from '../../../util/createEnchantmentMap';
import { getMaxToxicity } from '../../../util/getMaxToxicity';

export const infusingEnchantments: ClothingEnchantment[] = realms.flatMap(
  (realm): ClothingEnchantment[] =>
    rarities.map(
      (rarity): ClothingEnchantment => ({
        kind: `infusing_${realm}_${rarity}`,
        realm: realm,
        rarity: rarity,
        itemKind: 'clothing',
        name: 'Infusing',
        combatStats: {
          maxtoxicity: Math.floor(getMaxToxicity(realm) * (0.05 + rarities.indexOf(rarity) * 0.05)),
          itemEffectiveness: Math.floor(
            (realms.indexOf(realm) - 3) * 2 + rarities.indexOf(rarity) * 2,
          ),
        },
      }),
    ),
);

export const clothinginfusingEnchantmentMap: EnchantmentMap<ClothingEnchantment> =
  createEnchantmentMap(infusingEnchantments);
