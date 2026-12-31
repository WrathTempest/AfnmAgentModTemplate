import { EnchantmentMap, MountEnchantment } from '../../../types/item';
import { rarities } from '../../../types/rarity';
import { realmScaling, realms } from '../../../types/realm';
import { createEnchantmentMap } from '../../../util/createEnchantmentMap';
import { getMountSpeed } from '../../../util/getMountSpeed';

export const speedEnchantments: MountEnchantment[] = realms.flatMap((realm): MountEnchantment[] =>
  rarities.map(
    (rarity): MountEnchantment => ({
      kind: `speed_${realm}_${rarity}`,
      realm: realm,
      rarity: rarity,
      itemKind: 'mount',
      name: 'Northwind',
      speed: getMountSpeed(realm, 'Early', 0.1 + rarities.indexOf(rarity) * 0.05),
      qiAbsorption: realmScaling[realm] * (20 + rarities.indexOf(rarity) * 5),
    }),
  ),
);

export const speedEnchantmentMap: EnchantmentMap<MountEnchantment> =
  createEnchantmentMap(speedEnchantments);
