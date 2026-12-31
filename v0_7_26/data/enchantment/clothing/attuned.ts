import { ClothingEnchantment, EnchantmentMap } from '../../../types/item';
import { rarities } from '../../../types/rarity';
import { realmScaling, realms } from '../../../types/realm';
import { createEnchantmentMap } from '../../../util/createEnchantmentMap';

export const attunedEnchantments: ClothingEnchantment[] = realms.flatMap(
  (realm): ClothingEnchantment[] =>
    rarities.map(
      (rarity): ClothingEnchantment => ({
        kind: `attuned_${realm}_${rarity}`,
        realm: realm,
        rarity: rarity,
        itemKind: 'clothing',
        name: 'Attuned',
        masteryPoints: realms.indexOf(realm) * 3 + rarities.indexOf(rarity) * 2,
        qiAbsorption: realmScaling[realm] * (20 + rarities.indexOf(rarity) * 10),
      }),
    ),
);

export const clothingAttunedEnchantmentMap: EnchantmentMap<ClothingEnchantment> =
  createEnchantmentMap(attunedEnchantments);
