import { getFlatHealth } from '../../../util/battleLengthToTTK';
import { ClothingEnchantment, EnchantmentMap } from '../../../types/item';
import { rarities } from '../../../types/rarity';
import { realms } from '../../../types/realm';

import { createEnchantmentMap } from '../../../util/createEnchantmentMap';

export const protectiveEnchantments: ClothingEnchantment[] = realms.flatMap(
  (realm): ClothingEnchantment[] =>
    rarities.map((rarity): ClothingEnchantment => ({
      kind: `protective_${realm}_${rarity}`,
      realm: realm,
      rarity: rarity,
      itemKind: 'clothing',
      name: 'Protective',
      combatStats: {
        maxhp: Math.floor(getFlatHealth(realm, 'Early') * (0.1 + rarities.indexOf(rarity) * 0.025)),
        barrierMitigation: (rarities.indexOf(rarity) + 1) * 2,
      },
    })),
);

export const clothingProtectiveEnchantmentMap: EnchantmentMap<ClothingEnchantment> =
  createEnchantmentMap(protectiveEnchantments);
