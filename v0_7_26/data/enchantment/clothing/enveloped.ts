import { getFlatHealth } from '../../../util/battleLengthToTTK';
import { ClothingEnchantment } from '../../../types/item';
import { rarities } from '../../../types/rarity';
import { realms } from '../../../types/realm';

export const envelopedEnchantments: ClothingEnchantment[] = realms.flatMap(
  (realm): ClothingEnchantment[] =>
    rarities.map((rarity): ClothingEnchantment => ({
      kind: `enveloped_${realm}_${rarity}`,
      realm: realm,
      rarity: rarity,
      itemKind: 'clothing',
      name: 'Enveloped',
      combatStats: {
        maxbarrier: Math.floor(
          getFlatHealth(realm, 'Early') * (0.2 + rarities.indexOf(rarity) * 0.05),
        ),
        barrierMitigation: (rarities.indexOf(rarity) + 1) * 2,
      },
    })),
);
