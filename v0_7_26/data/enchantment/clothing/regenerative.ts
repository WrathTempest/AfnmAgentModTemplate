import { getFlatHealth } from '../../../util/battleLengthToTTK';

import { ClothingEnchantment } from '../../../types/item';
import { rarities } from '../../../types/rarity';
import { realms } from '../../../types/realm';

export const regenerativeEnchantments: ClothingEnchantment[] = realms.flatMap(
  (realm): ClothingEnchantment[] =>
    rarities.map((rarity): ClothingEnchantment => ({
      kind: `regenerative_${realm}_${rarity}`,
      realm: realm,
      rarity: rarity,
      itemKind: 'clothing',
      name: 'Regenerative',
      combatStats: {
        overheal: rarities.indexOf(rarity) * 2,
        healingBoost: rarities.indexOf(rarity) * 2,
        maxhp: Math.floor(getFlatHealth(realm, 'Early') * (0.2 + rarities.indexOf(rarity) * 0.05)),
      },
    })),
);
