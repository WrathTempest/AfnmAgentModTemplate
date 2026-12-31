import { EnchantmentMap, MountEnchantment } from '../../../types/item';
import { rarities } from '../../../types/rarity';
import { realmScaling, realms } from '../../../types/realm';
import { createEnchantmentMap } from '../../../util/createEnchantmentMap';

export const masteryEnchantments: MountEnchantment[] = realms.flatMap((realm): MountEnchantment[] =>
  rarities.map(
    (rarity): MountEnchantment => ({
      kind: `meditative_${realm}_${rarity}`,
      realm: realm,
      rarity: rarity,
      itemKind: 'mount',
      name: 'Meditative',
      masteryPoints: realms.indexOf(realm) * 3 + rarities.indexOf(rarity) * 2,
      qiAbsorption: realmScaling[realm] * (20 + rarities.indexOf(rarity) * 10),
    }),
  ),
);

export const mountMasteryEnchantmentMap: EnchantmentMap<MountEnchantment> =
  createEnchantmentMap(masteryEnchantments);
