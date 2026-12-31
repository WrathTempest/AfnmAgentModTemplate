import { MountEnchantment } from '../../../types/item';
import { rarities } from '../../../types/rarity';
import { realms } from '../../../types/realm';

export const pureMasteryEnchantments: MountEnchantment[] = realms.flatMap(
  (realm): MountEnchantment[] =>
    rarities.map(
      (rarity): MountEnchantment => ({
        kind: `pureMastery_${realm}_${rarity}`,
        realm: realm,
        rarity: rarity,
        itemKind: 'mount',
        name: 'Masterful',
        masteryPoints: realms.indexOf(realm) * 4 + rarities.indexOf(rarity) * 3,
      }),
    ),
);
