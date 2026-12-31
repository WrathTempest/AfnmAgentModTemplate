import { EnchantmentMap, MountEnchantment } from '../../../types/item';
import { rarities } from '../../../types/rarity';
import { realms } from '../../../types/realm';
import { createEnchantmentMap } from '../../../util/createEnchantmentMap';
import { getClothingCharisma } from '../../../util/getClothingCharisma';

export const charismaEnchantments: MountEnchantment[] = realms.flatMap(
  (realm): MountEnchantment[] =>
    rarities.map(
      (rarity): MountEnchantment => ({
        kind: `dazzling_${realm}_${rarity}`,
        realm: realm,
        rarity: rarity,
        itemKind: 'mount',
        name: 'Dazzling',
        charisma: getClothingCharisma(realm, 0.3 + rarities.indexOf(rarity) * 0.075),
      }),
    ),
);

export const mountCharismaEnchantmentMap: EnchantmentMap<MountEnchantment> =
  createEnchantmentMap(charismaEnchantments);
