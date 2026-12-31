import { MountEnchantment } from '../../../types/item';
import { rarities } from '../../../types/rarity';
import { realms } from '../../../types/realm';
import { getMountSpeed } from '../../../util/getMountSpeed';

export const soaringEnchantments: MountEnchantment[] = realms.flatMap((realm): MountEnchantment[] =>
  rarities.map(
    (rarity): MountEnchantment => ({
      kind: `soaring_${realm}_${rarity}`,
      realm: realm,
      rarity: rarity,
      itemKind: 'mount',
      name: 'Soaring',
      speed: getMountSpeed(realm, 'Early', 0.2 + rarities.indexOf(rarity) * 0.1),
    }),
  ),
);
