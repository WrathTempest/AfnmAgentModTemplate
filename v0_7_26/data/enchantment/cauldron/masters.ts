import { CraftingEquipmentEnchantment, EnchantmentMap } from '../../../types/item';
import { rarities } from '../../../types/rarity';
import { realms } from '../../../types/realm';
import { getCraftingEquipmentStats } from '../../../util/bonusPoolPerRealm';
import { createEnchantmentMap } from '../../../util/createEnchantmentMap';

export const mastersEnchantments: CraftingEquipmentEnchantment[] = realms.flatMap(
  (realm): CraftingEquipmentEnchantment[] =>
    rarities.map(
      (rarity): CraftingEquipmentEnchantment => ({
        kind: `masters_${realm}_${rarity}`,
        realm: realm,
        rarity: rarity,
        itemKind: 'cauldron',
        name: 'Masters',
        stats: {
          ...getCraftingEquipmentStats(
            realm,
            'Late',
            {
              pool: 0,
              intensity: 0.02 + rarities.indexOf(rarity) * 0.01,
              control: 0.02 + rarities.indexOf(rarity) * 0.01,
            },
            'cauldron',
          ),
        },
      }),
    ),
);

export const craftingEquipmentMastersEnchantmentMap: EnchantmentMap<CraftingEquipmentEnchantment> =
  createEnchantmentMap(mastersEnchantments);
