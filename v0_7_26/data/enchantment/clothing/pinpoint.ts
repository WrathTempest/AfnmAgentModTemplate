import { ClothingEnchantment, EnchantmentMap } from '../../../types/item';
import { rarities } from '../../../types/rarity';
import { realms } from '../../../types/realm';
import { createEnchantmentMap } from '../../../util/createEnchantmentMap';

export const pinpointEnchantments: ClothingEnchantment[] = realms.flatMap(
  (realm): ClothingEnchantment[] =>
    rarities.map((rarity): ClothingEnchantment => ({
      kind: `pinpoint_${realm}_${rarity}`,
      realm: realm,
      rarity: rarity,
      itemKind: 'clothing',
      name: 'Pinpoint',
      combatStats: {
        critchance:
          Math.floor((rarities.indexOf(rarity) + 1) * 1.5) + Math.floor(realms.indexOf(realm) / 2),
        critmultiplier: (rarities.indexOf(rarity) + 1) * 10 + 5 * realms.indexOf(realm),
      },
    })),
);

export const clothingPinpointEnchantmentMap: EnchantmentMap<ClothingEnchantment> =
  createEnchantmentMap(pinpointEnchantments);
