import { CraftingEquipmentEnchantment, EnchantmentMap } from '../../../types/item';
import { rarities } from '../../../types/rarity';
import { realms } from '../../../types/realm';
import { getCraftingEquipmentStats } from '../../../util/bonusPoolPerRealm';
import { createEnchantmentMap } from '../../../util/createEnchantmentMap';

export const overchargedEnchantments: CraftingEquipmentEnchantment[] = realms.flatMap(
  (realm): CraftingEquipmentEnchantment[] =>
    rarities.map(
      (rarity): CraftingEquipmentEnchantment => ({
        kind: `overcharged_${realm}_${rarity}`,
        realm: realm,
        rarity: rarity,
        itemKind: 'cauldron',
        name: 'Overcharged',
        stats: {
          ...getCraftingEquipmentStats(
            realm,
            'Late',
            {
              pool: 0.45 + rarities.indexOf(rarity) * 0.1,
              intensity: -0.1,
              control: -0.1,
            },
            'cauldron',
          ),
        },
      }),
    ),
);

export const craftingEquipmentOverchargedEnchantmentMap: EnchantmentMap<CraftingEquipmentEnchantment> =
  createEnchantmentMap(overchargedEnchantments);
