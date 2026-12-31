import { CraftingEquipmentEnchantment, EnchantmentMap } from '../../../types/item';
import { rarities } from '../../../types/rarity';
import { realms } from '../../../types/realm';
import { getCraftingEquipmentStats } from '../../../util/bonusPoolPerRealm';
import { createEnchantmentMap } from '../../../util/createEnchantmentMap';

export const chargedEnchantments: CraftingEquipmentEnchantment[] = realms.flatMap(
  (realm): CraftingEquipmentEnchantment[] =>
    rarities.map(
      (rarity): CraftingEquipmentEnchantment => ({
        kind: `charged_${realm}_${rarity}`,
        realm: realm,
        rarity: rarity,
        itemKind: 'cauldron',
        name: 'Charged',
        stats: {
          ...getCraftingEquipmentStats(
            realm,
            'Late',
            { pool: 0.25 + rarities.indexOf(rarity) * 0.06, intensity: 0, control: 0 },
            'cauldron',
          ),
        },
      }),
    ),
);

export const craftingEquipmentChargedEnchantmentMap: EnchantmentMap<CraftingEquipmentEnchantment> =
  createEnchantmentMap(chargedEnchantments);
