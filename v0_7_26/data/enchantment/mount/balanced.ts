import { EnchantmentMap, MountEnchantment } from '../../../types/item';
import { rarities } from '../../../types/rarity';
import { realmScaling, realms } from '../../../types/realm';
import { createEnchantmentMap } from '../../../util/createEnchantmentMap';
import { getClothingCharisma } from '../../../util/getClothingCharisma';
import { getMountSpeed } from '../../../util/getMountSpeed';
import { tr } from '../../../util/translation';

export const balancedEnchantments: MountEnchantment[] = realms.flatMap(
  (realm): MountEnchantment[] =>
    rarities.map(
      (rarity): MountEnchantment => ({
        kind: `balanced_${realm}_${rarity}`,
        realm: realm,
        rarity: rarity,
        itemKind: 'mount',
        name: 'Balanced',
        displayName: tr('Balanced', {}, 'enchantment'),
        masteryPoints: realms.indexOf(realm) * 2 + rarities.indexOf(rarity),
        charisma: getClothingCharisma(realm, 0.2 + rarities.indexOf(rarity) * 0.05),
        qiAbsorption: Math.floor(realmScaling[realm] * (20 + rarities.indexOf(rarity) * 5)),
        speed: getMountSpeed(realm, 'Early', 0.05 + rarities.indexOf(rarity) * 0.025),
      }),
    ),
);

export const mountBalancedEnchantmentMap: EnchantmentMap<MountEnchantment> =
  createEnchantmentMap(balancedEnchantments);
