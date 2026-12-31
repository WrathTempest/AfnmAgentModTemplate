import { getFlatHealth } from '../../../util/battleLengthToTTK';
import { ClothingEnchantment } from '../../../types/item';
import { rarities } from '../../../types/rarity';
import { realms } from '../../../types/realm';

export const seepingShieldEnchantments: ClothingEnchantment[] = realms.flatMap(
  (realm): ClothingEnchantment[] =>
    rarities.map((rarity): ClothingEnchantment => ({
      kind: `seepingShield_${realm}_${rarity}`,
      realm: realm,
      rarity: rarity,
      itemKind: 'clothing',
      name: 'Seeping Shield',
      combatStats: {
        barrierBleed: 3,
        maxbarrier: Math.floor(
          getFlatHealth(realm, 'Early') * (0.4 + rarities.indexOf(rarity) * 0.1),
        ),
        barrierMitigation: (rarities.indexOf(rarity) + 1) * 4,
      },
    })),
);
