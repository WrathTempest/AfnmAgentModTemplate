import { CraftingEquipmentEnchantment, EnchantmentMap } from '../../../types/item';
import { rarities } from '../../../types/rarity';
import { realms } from '../../../types/realm';
import { getCraftingEquipmentStats } from '../../../util/bonusPoolPerRealm';
import { createEnchantmentMap } from '../../../util/createEnchantmentMap';

export const forcefulEnchantments: CraftingEquipmentEnchantment[] = realms.flatMap(
  (realm): CraftingEquipmentEnchantment[] =>
    rarities.map(
      (rarity): CraftingEquipmentEnchantment => ({
        kind: `forceful_${realm}_${rarity}`,
        realm: realm,
        rarity: rarity,
        itemKind: 'cauldron',
        name: 'Forceful',
        stats: {
          ...getCraftingEquipmentStats(
            realm,
            'Late',
            { pool: 0, intensity: 0.05 + rarities.indexOf(rarity) * 0.02, control: 0 },
            'cauldron',
          ),
        },
      }),
    ),
);

export const craftingEquipmentForcefulEnchantmentMap: EnchantmentMap<CraftingEquipmentEnchantment> =
  createEnchantmentMap(forcefulEnchantments);
