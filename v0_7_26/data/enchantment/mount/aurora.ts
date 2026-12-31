import { MountEnchantment } from '../../../types/item';
import { rarities } from '../../../types/rarity';
import { realms } from '../../../types/realm';
import { getClothingCharisma } from '../../../util/getClothingCharisma';
import { getMountSpeed } from '../../../util/getMountSpeed';

export const auroraEnchantments: MountEnchantment[] = realms.flatMap((realm): MountEnchantment[] =>
  rarities.map(
    (rarity): MountEnchantment => ({
      kind: `aurora_${realm}_${rarity}`,
      realm: realm,
      rarity: rarity,
      itemKind: 'mount',
      name: 'Aurora',
      speed: getMountSpeed(realm, 'Early', 0.1 + rarities.indexOf(rarity) * 0.05),
      charisma: getClothingCharisma(realm, 0.2 + rarities.indexOf(rarity) * 0.03),
    }),
  ),
);
